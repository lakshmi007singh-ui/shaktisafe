package com.safety.dto;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Size;

public class ChatRequest {

    @NotBlank(message = "Message is required.")
    @Size(max = 500, message = "Message too long.")
    private String message;

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
