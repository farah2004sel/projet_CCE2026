package com.mc.icmc.service.impl;

import com.mc.icmc.domain.Demande;
import com.mc.icmc.repository.IDemandeRepository;
import com.mc.icmc.service.IDemandeService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@Transactional
public class DemandeServiceImpl implements IDemandeService {

    private final IDemandeRepository demandeRepository;

    public DemandeServiceImpl(IDemandeRepository demandeRepository) {
        this.demandeRepository = demandeRepository;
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
    public Demande validateRequest(Long id) {
        Demande demande = findById(id);
        if (!"En attente".equalsIgnoreCase(demande.getStatus())) {
            throw new RuntimeException("Impossible de valider cette demande");
        }
        demande.setStatus("Validé");
        return demandeRepository.save(demande);
    }

    @Override
    public Demande findByDocument(String filename) {
        return demandeRepository.findByDocument(filename).orElse(null);
    }
    @Override
    public Demande rejectRequest(Long id, String reason) {
        Demande demande = findById(id);
        if (!"En attente".equalsIgnoreCase(demande.getStatus())) {
            throw new RuntimeException("Impossible de refuser cette demande");
        }
        demande.setStatus("Refusé");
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