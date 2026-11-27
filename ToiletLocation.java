package com.rahatmap.model;

public class ToiletLocation {

    private Long id;
    private String name;
    private String landmark;
    private String address;
    private double latitude;
    private double longitude;
    private boolean openNow;
    private String openingHours;
    private boolean free;
    private String costLabel;
    private boolean wheelchairAccessible;
    private String accessibilityDetails;
    private String lastChecked;
    private boolean userSuggested;

    public ToiletLocation() {
    }

    public ToiletLocation(
            Long id,
            String name,
            String landmark,
            String address,
            double latitude,
            double longitude,
            boolean openNow,
            String openingHours,
            boolean free,
            String costLabel,
            boolean wheelchairAccessible,
            String accessibilityDetails,
            String lastChecked,
            boolean userSuggested) {
        this.id = id;
        this.name = name;
        this.landmark = landmark;
        this.address = address;
        this.latitude = latitude;
        this.longitude = longitude;
        this.openNow = openNow;
        this.openingHours = openingHours;
        this.free = free;
        this.costLabel = costLabel;
        this.wheelchairAccessible = wheelchairAccessible;
        this.accessibilityDetails = accessibilityDetails;
        this.lastChecked = lastChecked;
        this.userSuggested = userSuggested;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getLandmark() {
        return landmark;
    }

    public void setLandmark(String landmark) {
        this.landmark = landmark;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public double getLatitude() {
        return latitude;
    }

    public void setLatitude(double latitude) {
        this.latitude = latitude;
    }

    public double getLongitude() {
        return longitude;
    }

    public void setLongitude(double longitude) {
        this.longitude = longitude;
    }

    public boolean isOpenNow() {
        return openNow;
    }

    public void setOpenNow(boolean openNow) {
        this.openNow = openNow;
    }

    public String getOpeningHours() {
        return openingHours;
    }

    public void setOpeningHours(String openingHours) {
        this.openingHours = openingHours;
    }

    public boolean isFree() {
        return free;
    }

    public void setFree(boolean free) {
        this.free = free;
    }

    public String getCostLabel() {
        return costLabel;
    }

    public void setCostLabel(String costLabel) {
        this.costLabel = costLabel;
    }

    public boolean isWheelchairAccessible() {
        return wheelchairAccessible;
    }

    public void setWheelchairAccessible(boolean wheelchairAccessible) {
        this.wheelchairAccessible = wheelchairAccessible;
    }

    public String getAccessibilityDetails() {
        return accessibilityDetails;
    }

    public void setAccessibilityDetails(String accessibilityDetails) {
        this.accessibilityDetails = accessibilityDetails;
    }

    public String getLastChecked() {
        return lastChecked;
    }

    public void setLastChecked(String lastChecked) {
        this.lastChecked = lastChecked;
    }

    public boolean isUserSuggested() {
        return userSuggested;
    }

    public void setUserSuggested(boolean userSuggested) {
        this.userSuggested = userSuggested;
    }
}
