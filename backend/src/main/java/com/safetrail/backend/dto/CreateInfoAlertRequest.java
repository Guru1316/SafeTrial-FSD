package com.safetrail.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CreateInfoAlertRequest {

    @NotNull
    @Positive
    private Long touristId;

    @NotBlank
    @Size(max = 500)
    private String message;

    private Double latitude;
    private Double longitude;
}
