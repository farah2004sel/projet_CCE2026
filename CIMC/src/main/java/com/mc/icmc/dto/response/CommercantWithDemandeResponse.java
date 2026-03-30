package com.mc.icmc.dto.response;

public record CommercantWithDemandeResponse(

        Long id,
        String societe,
        String repName,
        String repNationality,
        String residenceDate,
        String status,

        String telephone,
        String activite,
        String adresseActivite

) {}
