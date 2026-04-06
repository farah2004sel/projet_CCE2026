package com.mc.icmc.service.impl;

import com.mc.icmc.domain.Demande;
import com.mc.icmc.repository.IDemandeRepository;
import com.mc.icmc.service.IDemandeService;
import com.mc.icmc.service.PdfCardService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Year;
import java.util.List;
import java.util.Map;

@Service
@Transactional
public class DemandeServiceImpl implements IDemandeService {

    private final IDemandeRepository demandeRepository;
    private final PdfCardService pdfCardService;

    public DemandeServiceImpl(IDemandeRepository demandeRepository, PdfCardService pdfCardService) {
        this.demandeRepository = demandeRepository;
        this.pdfCardService = pdfCardService;
    }

    @Override
    public Demande save(Demande demande) {
        return demandeRepository.save(demande);
    }

    @Override
    public List<Demande> findAll() {
        return demandeRepository.findAll();
    }

    @Override
    public List<Demande> findByUserId(Long userId) {
        return demandeRepository.findByUser_Id(userId);
    }

    @Override
    public Demande findById(Long id) {
        return demandeRepository.findById(id).orElse(null);
    }

    @Override
    public void deleteById(Long id) {
        demandeRepository.deleteById(id);
    }

    @Override
    public void cancelRequest(Long id) {
        Demande demande = demandeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Demande introuvable"));

         if (!"en attente".equalsIgnoreCase(demande.getStatus().trim())) {
            throw new RuntimeException("Impossible d'annuler cette demande");
        }

        demande.setStatus("Annulée");
        demandeRepository.save(demande);
    }
    @Override
    public Demande validateRequest(Long id, String dateValidite, String dateEmission) {
        Demande demande = findById(id);
        demande.setStatus("Validé");
        demande.setDateValidite(dateValidite);
        demande.setDateEmission(dateEmission);
        String numeroCarte = "CCE-" + Year.now().getValue() + "-" + String.format("%05d", id);
        demande.setNumeroCarte(numeroCarte);
        Demande saved = demandeRepository.save(demande);
        try {
            String pdfFile = pdfCardService.generateCard(saved);
            saved.setPdfPath(pdfFile);
            saved = demandeRepository.save(saved);
        } catch (Exception e) {
            // PDF generation failed — demande is still validated
        }
        return saved;
    }

    @Override
    public Demande findByDocument(String filename) {
        return demandeRepository.findByDocument(filename).orElse(null);
    }
    @Override
    public Demande rejectRequest(Long id, String reason) {
        Demande demande = findById(id);
        demande.setStatus("Refusé");
        if (reason != null && !reason.isBlank()) {
            demande.setComiteAvis(demande.getComiteAvis() != null
                ? demande.getComiteAvis() + "\nMotif: " + reason
                : "Motif: " + reason);
        }
        return demandeRepository.save(demande);
    }

    @Override
    public Demande sendForReview(Long id) {
        Demande demande = findById(id);
        demande.setStatus("Informations à vérifier");
        return demandeRepository.save(demande);
    }

    @Override
    public Demande setProcessing(Long id) {
        Demande demande = findById(id);
        demande.setStatus("Traitement");
        return demandeRepository.save(demande);
    }
     @Override
    public Demande updateDemande(Long id, Map<String, Object> updates) {
        Demande existing = demandeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Demande introuvable"));

         if (!"En attente".equalsIgnoreCase(existing.getStatus().trim())) {
            throw new RuntimeException("Modification Impossible");
        }

        updates.forEach((key, value) -> {
            if (value != null) {
                switch (key) {
                    case "type" -> existing.setType((String) value);
                    case "cardType" -> existing.setCardType((String) value);
                    case "activite" -> existing.setActivite((String) value);
                    case "adresseSiege" -> existing.setAdresseSiege((String) value);
                    case "adresseActivite" -> existing.setAdresseActivite((String) value);
                    case "telephone" -> existing.setTelephone((String) value);
                    case "responsableLegal" -> existing.setResponsableLegal((String) value);
                 }
            }
        });



        return demandeRepository.save(existing);
    }
}