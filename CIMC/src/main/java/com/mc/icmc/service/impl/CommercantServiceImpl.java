package com.mc.icmc.service.impl;

import com.mc.icmc.domain.Commercant;
import com.mc.icmc.dto.response.CommercantResponse;
import com.mc.icmc.repository.ICommercantRepository;
import com.mc.icmc.service.ICommercantService;
import com.mc.icmc.dto.response.CommercantWithDemandeResponse;
import com.mc.icmc.repository.IDemandeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import com.mc.icmc.domain.Demande;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CommercantServiceImpl implements ICommercantService {

    private final ICommercantRepository commercantRepository;
    private final IDemandeRepository demandeRepository;
     private CommercantResponse findResponse(Commercant c){
        return new CommercantResponse(
                c.getId(),
                c.getSociete(),
                c.getTypePersonne(),
                c.getUser() != null ? c.getUser().getId() : null,
                c.getNationaliteId(),
                c.getBirthDate(),
                c.getBirthPlace(),
                c.getResidenceDate(),
                c.getAddress(),
                c.getLegalForm(),
                c.getRepName(),
                c.getRepNationality(),
                c.getStatus()
        );
    }
    public List<CommercantWithDemandeResponse> getAllWithDemandes() {

        return commercantRepository.findAll().stream().map(c -> {

            Demande d = demandeRepository
                    .findTopByUser_IdOrderByDateAddedDesc(c.getUser().getId())
                    .orElse(null);

            return new CommercantWithDemandeResponse(
                    c.getId(),
                    c.getSociete(),
                    c.getRepName(),
                    c.getRepNationality(),
                    c.getResidenceDate(),
                    c.getStatus(),

                    d != null ? d.getTelephone() : null,
                    d != null ? d.getActivite() : null,
                    d != null ? d.getAdresseActivite() : null
            );

        }).toList();
    }

    public CommercantResponse deactivate(Long id) {
        Commercant c = commercantRepository.findById(id).orElseThrow();
        c.setStatus("INACTIVE");
        return findResponse(commercantRepository.save(c));
    }
     @Override
    public Commercant save(Commercant commercant) {
        return commercantRepository.save(commercant);
    }

     @Override
    public List<Commercant> findAll() {
        return commercantRepository.findAll();
    }

     @Override
    public List<CommercantResponse> findAllResponse() {
        return commercantRepository.findAll().stream()
                .map(this::findResponse)
                .collect(Collectors.toList());
    }

     @Override
    public CommercantResponse getOne(Long id){
        Commercant c = commercantRepository.findById(id).orElseThrow();
        return findResponse(c);
    }

     @Override
    public Commercant findById(Long id) {
        return commercantRepository.findById(id).orElse(null);
    }

     @Override
    public void delete(Long id) {
        commercantRepository.deleteById(id);
    }

     @Override
    public CommercantResponse accept(Long id){
        Commercant c = commercantRepository.findById(id).orElseThrow();
        c.setStatus("ACCEPTED");

        return findResponse(commercantRepository.save(c));
    }

     @Override
    public CommercantResponse refuse(Long id, String reason){
        Commercant c = commercantRepository.findById(id).orElseThrow();
        c.setStatus("REFUSED");
        c.setRefusReason(reason);

        return findResponse(commercantRepository.save(c));
    }

     @Override
    public Commercant findByUserId(Long userId) {
        return commercantRepository.findByUser_Id(userId).orElse(null);
    }

     @Override
    public Commercant updateProfile(Long userId, Commercant updatedProfile) {

        Commercant existing = commercantRepository.findByUser_Id(userId).orElse(null);

        if (existing == null) {
            existing = new Commercant();
            existing.setUser(updatedProfile.getUser());
        }

        existing.setSociete(updatedProfile.getSociete());
        existing.setTypePersonne(updatedProfile.getTypePersonne());
        existing.setNationaliteId(updatedProfile.getNationaliteId());

        existing.setBirthDate(updatedProfile.getBirthDate());
        existing.setBirthPlace(updatedProfile.getBirthPlace());
        existing.setResidenceDate(updatedProfile.getResidenceDate());
        existing.setAddress(updatedProfile.getAddress());

        existing.setLegalForm(updatedProfile.getLegalForm());
        existing.setRepName(updatedProfile.getRepName());
        existing.setRepNationality(updatedProfile.getRepNationality());

        return commercantRepository.save(existing);
    }
}