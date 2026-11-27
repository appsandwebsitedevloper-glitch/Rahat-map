package com.rahatmap.model;

public class ToiletReport {

    private Long id;
    private Long toiletId;
    private String toiletName;
    private String issueType;
    private String details;
    private String submittedAt;

    public ToiletReport() {
    }

    public ToiletReport(Long id, Long toiletId, String toiletName, String issueType, String details, String submittedAt) {
        this.id = id;
        this.toiletId = toiletId;
        this.toiletName = toiletName;
        this.issueType = issueType;
        this.details = details;
        this.submittedAt = submittedAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getToiletId() {
        return toiletId;
    }

    public void setToiletId(Long toiletId) {
        this.toiletId = toiletId;
    }

    public String getToiletName() {
        return toiletName;
    }

    public void setToiletName(String toiletName) {
        this.toiletName = toiletName;
    }

    public String getIssueType() {
        return issueType;
    }

    public void setIssueType(String issueType) {
        this.issueType = issueType;
    }

    public String getDetails() {
        return details;
    }

    public void setDetails(String details) {
        this.details = details;
    }

    public String getSubmittedAt() {
        return submittedAt;
    }

    public void setSubmittedAt(String submittedAt) {
        this.submittedAt = submittedAt;
    }
}
