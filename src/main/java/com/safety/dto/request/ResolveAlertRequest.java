package com.safety.dto.request;

import javax.validation.constraints.Size;

public class ResolveAlertRequest {

    @Size(max = 300)
    private String note;

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
}
