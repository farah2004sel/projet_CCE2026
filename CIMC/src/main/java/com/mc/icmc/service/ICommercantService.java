package com.mc.icmc.service;

import com.mc.icmc.domain.Commercant;
import java.util.List;
import com.mc.icmc.dto.response.CommercantResponse;
import com.mc.icmc.dto.response.CommercantWithDemandeResponse;

public interface ICommercantService {

    Commercant save(Commercant commercant);

    List<Commercant> findAll();

    Commercant findById(Long id);

    void delete(Long id);
    List<CommercantResponse> findAllResponse();
    Commercant findByUserId(Long userId);
    Commercant updateProfile(Long userId, Commercant updatedProfile);
    CommercantResponse getOne(Long id);
    CommercantResponse accept(Long id);
    CommercantResponse refuse(Long id, String reason);
    List<CommercantWithDemandeResponse> getAllWithDemandes();

}