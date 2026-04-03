package com.mc.icmc.domain;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.time.LocalDateTime;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "demande")
public class Demande implements Serializable {

    private static final long serialVersionUID = 1L;
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "reference", nullable = false, length = 50)
    private String reference;

    @Column(name = "type", nullable = false, length = 50)
    private String type;

    @Column(name = "status", nullable = false, length = 50)
    private String status;

    @Column(name = "date_added", nullable = false)
    private LocalDateTime dateAdded;

    @Column(name = "card_type", length = 50)
    private String cardType;

    @Column(name = "document_paths", length = 1000)
    private String documentPaths;

    @Column(name = "activite")
    private String activite;

    @Column(name = "adresse_siege")
    private String adresseSiege;

    @Column(name = "adresse_activite")
    private String adresseActivite;

    @Column(name = "telephone")
    private String telephone;
    @Column(name = "comite_avis", length = 1000)
    private String comiteAvis;

    @Column(name = "responsable_legal")
    private String responsableLegal;

    @Column(name = "date_validite", length = 50)
    private String dateValidite;

    @Column(name = "date_emission", length = 50)
    private String dateEmission;

    @Column(name = "numero_carte", length = 50)
    private String numeroCarte;

    @Column(name = "pdf_path", length = 500)
    private String pdfPath;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", referencedColumnName = "id", nullable = false)
    @JsonIgnore
    private Users user;
}
