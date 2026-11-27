(function () {
    "use strict";

    // Demo reference center (Sector 15, Vashi, Navi Mumbai)
    const DEMO_CENTER = { lat: 19.0745, lng: 72.9970 };

    let toilets = Array.isArray(window.RAHATMAP_INITIAL_TOILETS) ? window.RAHATMAP_INITIAL_TOILETS : [];
    let reports = Array.isArray(window.RAHATMAP_INITIAL_REPORTS) ? window.RAHATMAP_INITIAL_REPORTS : [];

    let userLocation = null; // Set ONLY when the user explicitly clicks Recenter / Use Location
    let userMarker = null;
    let selectedToiletId = null;
    let lastFocusedElement = null;

    const filterState = {
        query: "",
        free: false,
        openNow: false,
        wheelchair: false
    };

    // DOM Elements
    const mapEl = document.getElementById("map");
    const recenterBtn = document.getElementById("recenter-btn");
    const locationStatusEl = document.getElementById("location-status");

    const searchInput = document.getElementById("search-input");
    const clearSearchBtn = document.getElementById("clear-search-btn");
    const filterToggleBtn = document.getElementById("filter-toggle-btn");
    const filterBar = document.getElementById("filter-bar");
    const filterCountBadge = document.getElementById("filter-count-badge");
    const filterChips = document.querySelectorAll(".filter-chip");
    const resultsCountEl = document.getElementById("results-count");
    const resetAllBtn = document.getElementById("reset-all-btn");
    const cardsContainer = document.getElementById("cards-container");
    const emptyStateEl = document.getElementById("empty-state");
    const emptyResetBtn = document.getElementById("empty-reset-btn");

    const navButtons = document.querySelectorAll("[data-view]");
    const viewPanes = {
        explore: document.getElementById("view-explore"),
        add: document.getElementById("view-add"),
        report: document.getElementById("view-report")
    };

    // Add Toilet Form Elements
    const addForm = document.getElementById("add-toilet-form");
    const useMapCenterBtn = document.getElementById("use-map-center-btn");
    const addLatInput = document.getElementById("add-lat");
    const addLngInput = document.getElementById("add-lng");
    const freeRadios = document.querySelectorAll('input[name="freeOption"]');
    const paidAmountWrap = document.getElementById("paid-amount-wrap");
    const addFormFeedback = document.getElementById("add-form-feedback");

    // Report Form Elements
    const reportForm = document.getElementById("report-form");
    const reportToiletSelect = document.getElementById("report-toilet-select");
    const reportFormFeedback = document.getElementById("report-form-feedback");
    const recentReportsList = document.getElementById("recent-reports-list");
    const noReportsMsg = document.getElementById("no-reports-msg");

    // Modal Elements
    const modalBackdrop = document.getElementById("detail-modal-backdrop");
    const modalCloseBtn = document.getElementById("modal-close-btn");
    const modalTitle = document.getElementById("modal-title");
    const modalDemoTag = document.getElementById("modal-demo-tag");
    const modalStatusBadge = document.getElementById("modal-status-badge");
    const modalDistance = document.getElementById("modal-distance");
    const modalLandmark = document.getElementById("modal-landmark");
    const modalAddress = document.getElementById("modal-address");
    const modalCost = document.getElementById("modal-cost");
    const modalHours = document.getElementById("modal-hours");
    const modalAccessibility = document.getElementById("modal-accessibility");
    const modalLastChecked = document.getElementById("modal-last-checked");
    const modalCenterBtn = document.getElementById("modal-center-btn");
    const modalReportBtn = document.getElementById("modal-report-btn");

    // Initialize Leaflet Map
    const map = L.map(mapEl, {
        zoomControl: true
    }).setView([DEMO_CENTER.lat, DEMO_CENTER.lng], 14);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap contributors"
    }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);
    const markerById = new Map();

    function createPinIcon(toilet, isHighlighted) {
        const fill = toilet.openNow && toilet.free ? "#0D7C7B" : "#E07A2B";
        const scale = isHighlighted ? "transform: scale(1.14);" : "";
        const svg = `
            <div style="display:flex;align-items:center;justify-content:center;${scale}">
                <svg viewBox="0 0 36 44" width="34" height="42" aria-hidden="true">
                    <path d="M18 1C8.6 1 1 8.6 1 18c0 11.4 17 25 17 25s17-13.6 17-25C35 8.6 27.4 1 18 1z"
                          fill="${fill}" stroke="#FFFFFF" stroke-width="2.2"/>
                    <circle cx="18" cy="17" r="8" fill="#FFFFFF" opacity="0.22"/>
                    <path d="M14 11h8v3h-8zM13 15h10v4a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4v-4zm3 8h4v3h-4z"
                          fill="#FFFFFF"/>
                </svg>
            </div>
        `;
        return L.divIcon({
            className: "rahat-pin-icon",
            html: svg,
            iconSize: [34, 42],
            iconAnchor: [17, 42],
            popupAnchor: [0, -38]
        });
    }

    function haversineKm(lat1, lon1, lat2, lon2) {
        const toRad = (deg) => (deg * Math.PI) / 180;
        const R = 6371;
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    function getReferencePoint() {
        return userLocation || DEMO_CENTER;
    }

    function formatDistance(toilet) {
        const ref = getReferencePoint();
        const km = haversineKm(ref.lat, ref.lng, toilet.latitude, toilet.longitude);
        if (km < 1) {
            return `${Math.max(0.1, km).toFixed(1)} km away`;
        }
        return `${km.toFixed(1)} km away`;
    }

    function getFilteredToilets() {
        const q = filterState.query.trim().toLowerCase();
        const ref = getReferencePoint();

        return toilets
            .filter((t) => {
                if (filterState.free && !t.free) return false;
                if (filterState.openNow && !t.openNow) return false;
                if (filterState.wheelchair && !t.wheelchairAccessible) return false;
                if (q) {
                    const haystack = `${t.name} ${t.landmark} ${t.address}`.toLowerCase();
                    if (!haystack.includes(q)) return false;
                }
                return true;
            })
            .sort((a, b) => {
                const distA = haversineKm(ref.lat, ref.lng, a.latitude, a.longitude);
                const distB = haversineKm(ref.lat, ref.lng, b.latitude, b.longitude);
                return distA - distB;
            });
    }

    function renderAll() {
        const filtered = getFilteredToilets();
        renderMapMarkers(filtered);
        renderCards(filtered);
        updateFilterMeta(filtered.length);
        populateReportSelect();
        renderRecentReports();
    }

    function renderMapMarkers(list) {
        markersLayer.clearLayers();
        markerById.clear();

        list.forEach((toilet) => {
            const marker = L.marker([toilet.latitude, toilet.longitude], {
                icon: createPinIcon(toilet, toilet.id === selectedToiletId),
                title: toilet.name
            });

            marker.on("click", () => {
                selectedToiletId = toilet.id;
                openDetailModal(toilet);
                highlightCard(toilet.id);
            });

            marker.addTo(markersLayer);
            markerById.set(toilet.id, marker);
        });
    }

    function renderCards(list) {
        cardsContainer.innerHTML = "";

        if (list.length === 0) {
            cardsContainer.hidden = true;
            emptyStateEl.hidden = false;
            return;
        }

        cardsContainer.hidden = false;
        emptyStateEl.hidden = true;

        list.forEach((toilet) => {
            const card = document.createElement("article");
            card.className = "toilet-card" + (toilet.id === selectedToiletId ? " is-highlighted" : "");
            card.dataset.toiletId = String(toilet.id);

            const statusClass = toilet.openNow ? "is-open" : "is-closed";
            const statusText = toilet.openNow ? "Open Now" : "Closed";
            const accessText = toilet.wheelchairAccessible ? "Wheelchair accessible" : "No step-free access";

            card.innerHTML = `
                <button type="button" class="card-main-btn" aria-label="View details for ${escapeHtml(toilet.name)}">
                    <div class="card-top-row">
                        <h3 class="card-title">${escapeHtml(toilet.name)}</h3>
                        <span class="distance-text">${escapeHtml(formatDistance(toilet))}</span>
                    </div>
                    <span class="status-badge ${statusClass}">${statusText}</span>
                    <div class="card-meta-row">
                        <span class="meta-item">
                            <span aria-hidden="true">${toilet.free ? "&#10003;" : "&#8377;"}</span>
                            <span>${escapeHtml(toilet.costLabel)}</span>
                        </span>
                        <span class="meta-item">
                            <span aria-hidden="true">&#9855;</span>
                            <span>${escapeHtml(accessText)}</span>
                        </span>
                    </div>
                    <p class="last-checked-text">Last checked: ${escapeHtml(toilet.lastChecked)}</p>
                </button>
                <button type="button" class="card-complaint-btn" aria-label="File a complaint for ${escapeHtml(toilet.name)}">
                    <span aria-hidden="true">&#9888;</span>
                    <span>File a Complaint</span>
                </button>
            `;

            const mainBtn = card.querySelector(".card-main-btn");
            mainBtn.addEventListener("click", () => {
                selectedToiletId = toilet.id;
                map.setView([toilet.latitude, toilet.longitude], 16, { animate: true });
                openDetailModal(toilet);
                highlightCard(toilet.id);
            });

            const complaintBtn = card.querySelector(".card-complaint-btn");
            complaintBtn.addEventListener("click", () => {
                goToReportForToilet(toilet.id);
            });

            cardsContainer.appendChild(card);
        });
    }

    function highlightCard(id) {
        document.querySelectorAll(".toilet-card").forEach((el) => {
            el.classList.toggle("is-highlighted", Number(el.dataset.toiletId) === id);
        });
    }

    function updateFilterMeta(count) {
        const activeFilters = [filterState.free, filterState.openNow, filterState.wheelchair].filter(Boolean).length;
        filterCountBadge.textContent = String(activeFilters);
        filterCountBadge.hidden = activeFilters === 0;

        const hasAnyFilter = activeFilters > 0 || filterState.query.trim().length > 0;
        resetAllBtn.hidden = !hasAnyFilter;

        resultsCountEl.textContent = count === 1
            ? "1 demo location shown"
            : `${count} demo locations shown`;
    }

    function resetFilters() {
        filterState.query = "";
        filterState.free = false;
        filterState.openNow = false;
        filterState.wheelchair = false;

        searchInput.value = "";
        clearSearchBtn.hidden = true;
        filterChips.forEach((chip) => chip.setAttribute("aria-pressed", "false"));
        renderAll();
    }

    // Search & Filter Events
    searchInput.addEventListener("input", () => {
        filterState.query = searchInput.value;
        clearSearchBtn.hidden = filterState.query.length === 0;
        renderAll();
    });

    clearSearchBtn.addEventListener("click", () => {
        filterState.query = "";
        searchInput.value = "";
        clearSearchBtn.hidden = true;
        searchInput.focus();
        renderAll();
    });

    filterToggleBtn.addEventListener("click", () => {
        const expanded = filterToggleBtn.getAttribute("aria-expanded") === "true";
        filterToggleBtn.setAttribute("aria-expanded", String(!expanded));
        filterBar.hidden = expanded;
    });

    filterChips.forEach((chip) => {
        chip.addEventListener("click", () => {
            const key = chip.dataset.filter;
            const nextState = chip.getAttribute("aria-pressed") !== "true";
            chip.setAttribute("aria-pressed", String(nextState));
            filterState[key] = nextState;
            renderAll();
        });
    });

    resetAllBtn.addEventListener("click", resetFilters);
    emptyResetBtn.addEventListener("click", resetFilters);

    // Location & Recenter (only requests permission when user clicks Recenter)
    recenterBtn.addEventListener("click", () => {
        if (userLocation) {
            map.setView([userLocation.lat, userLocation.lng], 15, { animate: true });
            locationStatusEl.textContent = "Centered on your current location";
            return;
        }

        if (!navigator.geolocation) {
            map.setView([DEMO_CENTER.lat, DEMO_CENTER.lng], 14, { animate: true });
            locationStatusEl.textContent = "Geolocation not supported — centered on demo area";
            return;
        }

        locationStatusEl.textContent = "Requesting location permission...";
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                userLocation = {
                    lat: pos.coords.latitude,
                    lng: pos.coords.longitude
                };
                if (userMarker) {
                    userMarker.setLatLng([userLocation.lat, userLocation.lng]);
                } else {
                    const userIcon = L.divIcon({
                        className: "user-location-wrapper",
                        html: '<div class="user-location-dot" title="You are here"></div>',
                        iconSize: [18, 18],
                        iconAnchor: [9, 9]
                    });
                    userMarker = L.marker([userLocation.lat, userLocation.lng], { icon: userIcon })
                        .bindTooltip("you are here", { permanent: true, direction: "bottom", offset: [0, 8] })
                        .addTo(map);
                }
                map.setView([userLocation.lat, userLocation.lng], 15, { animate: true });
                locationStatusEl.textContent = "Using your location for distances";
                renderAll();
            },
            () => {
                map.setView([DEMO_CENTER.lat, DEMO_CENTER.lng], 14, { animate: true });
                locationStatusEl.textContent = "Location permission declined — showing demo center";
            },
            { enableHighAccuracy: false, timeout: 8000 }
        );
    });

    // View Switching (Explore / Add Toilet / Report)
    function switchView(viewName) {
        Object.entries(viewPanes).forEach(([key, pane]) => {
            pane.hidden = key !== viewName;
        });

        navButtons.forEach((btn) => {
            const active = btn.dataset.view === viewName;
            btn.classList.toggle("is-active", active);
            if (active) {
                btn.setAttribute("aria-current", "page");
            } else {
                btn.removeAttribute("aria-current");
            }
        });

        if (viewName === "explore") {
            setTimeout(() => map.invalidateSize(), 60);
        }
    }

    navButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            switchView(btn.dataset.view);
        });
    });

    document.getElementById("brand-home-link").addEventListener("click", (e) => {
        e.preventDefault();
        switchView("explore");
    });

    function goToReportForToilet(toiletId) {
        switchView("report");
        populateReportSelect();
        reportToiletSelect.value = String(toiletId);
        reportToiletSelect.focus();
    }

    // Detail Modal
    function openDetailModal(toilet) {
        lastFocusedElement = document.activeElement;
        modalTitle.textContent = toilet.name;
        modalDemoTag.textContent = toilet.userSuggested ? "User-suggested (In-memory demo)" : "Demo record";
        modalStatusBadge.textContent = toilet.openNow ? "Open Now" : "Closed";
        modalStatusBadge.className = "status-badge " + (toilet.openNow ? "is-open" : "is-closed");
        modalDistance.textContent = formatDistance(toilet);
        modalLandmark.textContent = toilet.landmark;
        modalAddress.textContent = toilet.address;
        modalCost.textContent = toilet.costLabel;
        modalHours.textContent = toilet.openingHours;
        modalAccessibility.textContent = toilet.accessibilityDetails;
        modalLastChecked.textContent = toilet.lastChecked;

        modalCenterBtn.onclick = () => {
            closeDetailModal();
            switchView("explore");
            map.setView([toilet.latitude, toilet.longitude], 16, { animate: true });
        };

        modalReportBtn.onclick = () => {
            closeDetailModal();
            goToReportForToilet(toilet.id);
        };

        modalBackdrop.hidden = false;
        modalCloseBtn.focus();
    }

    function closeDetailModal() {
        modalBackdrop.hidden = true;
        if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
            lastFocusedElement.focus();
        }
    }

    modalCloseBtn.addEventListener("click", closeDetailModal);
    modalBackdrop.addEventListener("click", (e) => {
        if (e.target === modalBackdrop) {
            closeDetailModal();
        }
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !modalBackdrop.hidden) {
            closeDetailModal();
        }
    });

    // Add Toilet Form
    freeRadios.forEach((radio) => {
        radio.addEventListener("change", () => {
            const isFree = document.querySelector('input[name="freeOption"]:checked').value === "true";
            paidAmountWrap.hidden = isFree;
        });
    });

    useMapCenterBtn.addEventListener("click", () => {
        const center = map.getCenter();
        addLatInput.value = center.lat.toFixed(4);
        addLngInput.value = center.lng.toFixed(4);
    });

    addForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        addFormFeedback.hidden = true;

        const name = document.getElementById("add-name").value.trim();
        const landmark = document.getElementById("add-landmark").value.trim();
        const address = document.getElementById("add-address").value.trim();
        const latitude = parseFloat(addLatInput.value) || DEMO_CENTER.lat;
        const longitude = parseFloat(addLngInput.value) || DEMO_CENTER.lng;
        const isFree = document.querySelector('input[name="freeOption"]:checked').value === "true";
        const costLabel = document.getElementById("add-cost-label").value.trim();
        const openingHours = document.getElementById("add-hours").value.trim();
        const openNow = document.getElementById("add-open-now").checked;
        const wheelchairAccessible = document.getElementById("add-wheelchair").checked;

        if (!name || !landmark) {
            showFeedback(addFormFeedback, "Please enter both a place name and a nearby landmark.", false);
            return;
        }

        try {
            const res = await fetch("/api/toilets", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name,
                    landmark,
                    address,
                    latitude,
                    longitude,
                    free: isFree,
                    costLabel,
                    openNow,
                    openingHours,
                    wheelchairAccessible
                })
            });

            const data = await res.json();
            if (!res.ok) {
                showFeedback(addFormFeedback, data.error || "Could not add location.", false);
                return;
            }

            toilets.unshift(data);
            selectedToiletId = data.id;
            addForm.reset();
            addLatInput.value = DEMO_CENTER.lat.toFixed(4);
            addLngInput.value = DEMO_CENTER.lng.toFixed(4);
            paidAmountWrap.hidden = true;

            showFeedback(
                addFormFeedback,
                `"${data.name}" added to this demo session! (Resets when the server restarts.)`,
                true
            );
            renderAll();
            map.setView([data.latitude, data.longitude], 15, { animate: true });
        } catch (err) {
            showFeedback(addFormFeedback, "Network error while saving demo location.", false);
        }
    });

    // Report Form
    function populateReportSelect() {
        const currentValue = reportToiletSelect.value;
        reportToiletSelect.innerHTML = "";

        toilets.forEach((t) => {
            const opt = document.createElement("option");
            opt.value = String(t.id);
            opt.textContent = t.name;
            reportToiletSelect.appendChild(opt);
        });

        const generalOpt = document.createElement("option");
        generalOpt.value = "";
        generalOpt.textContent = "Other / Unlisted location";
        reportToiletSelect.appendChild(generalOpt);

        if (currentValue) {
            reportToiletSelect.value = currentValue;
        }
    }

    function renderRecentReports() {
        recentReportsList.innerHTML = "";
        noReportsMsg.hidden = reports.length > 0;

        reports.forEach((r) => {
            const li = document.createElement("li");
            li.className = "recent-report-item";
            li.innerHTML = `
                <strong>${escapeHtml(r.issueType)}</strong> &mdash; ${escapeHtml(r.toiletName)}
                ${r.details ? `<div style="margin-top:4px;color:#4D5E6B;">${escapeHtml(r.details)}</div>` : ""}
                <div style="margin-top:4px;font-size:0.76rem;color:#64748B;">Submitted: ${escapeHtml(r.submittedAt)}</div>
            `;
            recentReportsList.appendChild(li);
        });
    }

    reportForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        reportFormFeedback.hidden = true;

        const toiletId = reportToiletSelect.value;
        const issueTypeEl = document.querySelector('input[name="issueType"]:checked');
        const issueType = issueTypeEl ? issueTypeEl.value : "";
        const details = document.getElementById("report-details").value.trim();

        if (!issueType) {
            showFeedback(reportFormFeedback, "Please choose an issue type.", false);
            return;
        }

        try {
            const res = await fetch("/api/reports", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ toiletId, issueType, details })
            });

            const data = await res.json();
            if (!res.ok) {
                showFeedback(reportFormFeedback, data.error || "Could not submit report.", false);
                return;
            }

            reports.unshift(data);
            document.getElementById("report-details").value = "";
            showFeedback(
                reportFormFeedback,
                `Report recorded for "${data.toiletName}". (In-memory demo: resets on server restart.)`,
                true
            );
            renderRecentReports();
        } catch (err) {
            showFeedback(reportFormFeedback, "Network error while submitting demo report.", false);
        }
    });

    function showFeedback(el, message, isSuccess) {
        el.textContent = message;
        el.className = "form-feedback " + (isSuccess ? "is-success" : "is-error");
        el.hidden = false;
    }

    function escapeHtml(value) {
        if (value === null || value === undefined) return "";
        return String(value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    // Initial Render
    renderAll();
})();
