package com.mc.icmc.service;

import com.mc.icmc.domain.Demande;
import java.util.Map;
import java.util.List;

public interface IDemandeService {
    Demande save(Demande demande);
    List<Demande> findAll();
    List<Demande> findByUserId(Long userId);
    Demande findById(Long id);
    void deleteById(Long id);
    void cancelRequest(Long id);
    Demande updateDemande(Long id, Map<String, Object> updates);
    Demande validateRequest(Long id);
    Demande rejectRequest(Long id, String reason);
    Demande findByDocument(String documentName);

}
