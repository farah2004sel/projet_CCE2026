package com.mc.icmc.dto.response;

import java.io.Serializable;
import java.time.LocalDateTime;

public record DemandeResponse(
        Long id,
        String reference,
        String type,
        String status,
        LocalDateTime dateAdded,
        String cardType,
        String documentPaths,
        String activite,
        String adresseSiege,
        String adresseActivite,
        String telephone,
        String responsableLegal,
        String comiteAvis,
        String dateValidite,
        String dateEmission,
        String numeroCarte,
        String pdfPath
) implements Serializable { }
