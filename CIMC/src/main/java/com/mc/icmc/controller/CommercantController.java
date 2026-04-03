package com.mc.icmc.controller;

import com.mc.icmc.domain.Commercant;
import com.mc.icmc.dto.response.CommercantResponse;
import com.mc.icmc.dto.response.CommercantWithDemandeResponse;
import com.mc.icmc.service.ICommercantService;
import com.mc.icmc.service.IAuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/commercants")
@RequiredArgsConstructor
public class CommercantController {

    private final ICommercantService commercantService;
    private final IAuthService authService;

    // ---------------------------------------------
    // GET profile by userId
    // ---------------------------------------------
    @GetMapping("/profile/{userId}")
    public ResponseEntity<CommercantResponse> getProfile(@PathVariable Long userId) {
        Commercant c = commercantService.findByUserId(userId);
        if (c == null) {
            return ResponseEntity.notFound().build();
        }
        CommercantResponse response = new CommercantResponse(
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
        return ResponseEntity.ok(response);
    }

    // ---------------------------------------------
    // GET all commercants with latest demande
    // ---------------------------------------------
    @GetMapping("/with-demandes")
    public ResponseEntity<List<CommercantWithDemandeResponse>> getAllWithDemandes() {
        List<CommercantWithDemandeResponse> list = commercantService.getAllWithDemandes();
        return ResponseEntity.ok(list);
    }

    // ---------------------------------------------
    // UPDATE profile by userId
    // ---------------------------------------------
    @PutMapping("/profile/{userId}")
    public ResponseEntity<CommercantResponse> updateProfile(
            @PathVariable Long userId,
            @RequestBody Commercant commercant) {

        Commercant updated = commercantService.updateProfile(userId, commercant);
        CommercantResponse response = new CommercantResponse(
                updated.getId(),
                updated.getSociete(),
                updated.getTypePersonne(),
                updated.getUser() != null ? updated.getUser().getId() : null,
                updated.getNationaliteId(),
                updated.getBirthDate(),
                updated.getBirthPlace(),
                updated.getResidenceDate(),
                updated.getAddress(),
                updated.getLegalForm(),
                updated.getRepName(),
                updated.getRepNationality(),
                updated.getStatus()
        );
        return ResponseEntity.ok(response);
    }

    // ---------------------------------------------
    // CREATE profile for user
    // ---------------------------------------------
    @PostMapping("/create-profile/{userId}")
    public ResponseEntity<CommercantResponse> createProfile(
            @PathVariable Long userId,
            @RequestBody Commercant commercant) {

        Commercant existing = commercantService.findByUserId(userId);
        if (existing != null) {
            return ResponseEntity.badRequest().body(null);
        }

        commercant.setUser(authService.getUserById(userId));
        Commercant saved = commercantService.save(commercant);

        CommercantResponse response = new CommercantResponse(
                saved.getId(),
                saved.getSociete(),
                saved.getTypePersonne(),
                saved.getUser() != null ? saved.getUser().getId() : null,
                saved.getNationaliteId(),
                saved.getBirthDate(),
                saved.getBirthPlace(),
                saved.getResidenceDate(),
                saved.getAddress(),
                saved.getLegalForm(),
                saved.getRepName(),
                saved.getRepNationality(),
                saved.getStatus()
        );
        return ResponseEntity.ok(response);
    }

    // ---------------------------------------------
    // GET one commercant by id
    // ---------------------------------------------
    @GetMapping("/{id}")
    public ResponseEntity<CommercantResponse> getOne(@PathVariable Long id){
        CommercantResponse c = commercantService.getOne(id);
        if(c == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(c);
    }

    // ---------------------------------------------
    // DELETE commercant
    // ---------------------------------------------
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id){
        commercantService.delete(id);
        return ResponseEntity.noContent().build();
    }

    // ---------------------------------------------
    // ACCEPT commercant
    // ---------------------------------------------
    @PutMapping("/{id}/accept")
    public ResponseEntity<CommercantResponse> accept(@PathVariable Long id){
        CommercantResponse c = commercantService.accept(id);
        return ResponseEntity.ok(c);
    }

    // ---------------------------------------------
    // REFUSE commercant
    // ---------------------------------------------
    @PutMapping("/{id}/refuse")
    public ResponseEntity<CommercantResponse> refuse(
            @PathVariable Long id,
            @RequestParam String reason) {

        CommercantResponse c = commercantService.refuse(id, reason);
        return ResponseEntity.ok(c);
    }

    // ---------------------------------------------
    // GET all commercants
    // ---------------------------------------------
    @GetMapping
    public ResponseEntity<List<CommercantResponse>> getAllCommercants() {
        List<CommercantResponse> list = commercantService.findAllResponse();
        return ResponseEntity.ok(list);
    }

    // ---------------------------------------------
    // GET profile documents by userId
    // ---------------------------------------------
    @GetMapping("/profile-documents/{userId}")
    public ResponseEntity<java.util.Map<String, String>> getProfileDocuments(@PathVariable Long userId) {
        com.mc.icmc.domain.Commercant c = commercantService.findByUserId(userId);
        if (c == null) return ResponseEntity.ok(new java.util.LinkedHashMap<>());
        java.util.Map<String, String> docs = new java.util.LinkedHashMap<>();
        if (c.getDocPasseport() != null)          docs.put("passeport", c.getDocPasseport());
        if (c.getDocCarteSejour() != null)         docs.put("carteSejour", c.getDocCarteSejour());
        if (c.getDocPasseportsAssocies() != null)  docs.put("passeportsAssocies", c.getDocPasseportsAssocies());
        if (c.getDocCasierJudiciaire() != null)    docs.put("casierJudiciaire", c.getDocCasierJudiciaire());
        if (c.getDocCasierRepresentant() != null)  docs.put("casierRepresentant", c.getDocCasierRepresentant());
        if (c.getDocInfosResponsable() != null)    docs.put("infosResponsable", c.getDocInfosResponsable());
        return ResponseEntity.ok(docs);
    }

    @GetMapping("/profile/{userId}/document/{filename:.+}")
    public ResponseEntity<org.springframework.core.io.Resource> getProfileDocument(
            @PathVariable Long userId, @PathVariable String filename) {
        try {
            Path filePath = Paths.get(System.getProperty("user.dir"), "uploads", "profiles",
                    userId.toString(), filename).normalize();
            org.springframework.core.io.Resource resource =
                    new org.springframework.core.io.UrlResource(filePath.toUri());
            if (!resource.exists()) return ResponseEntity.notFound().build();
            return ResponseEntity.ok()
                    .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION,
                            "inline; filename=\"" + filename + "\"")
                    .contentType(org.springframework.http.MediaType.APPLICATION_PDF)
                    .body(resource);
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }

    // ---------------------------------------------
    // POST profile documents by userId
    // ---------------------------------------------
    @PostMapping("/profile/{userId}/documents")
    public ResponseEntity<String> uploadProfileDocuments(
            @PathVariable Long userId,
            @RequestParam Map<String, MultipartFile> files) {
        com.mc.icmc.domain.Commercant c = commercantService.findByUserId(userId);
        if (c == null) return ResponseEntity.badRequest().body("Profil introuvable");
        Path dir = Paths.get(System.getProperty("user.dir"), "uploads", "profiles", userId.toString());
        try {
            if (!Files.exists(dir)) Files.createDirectories(dir);
            for (Map.Entry<String, MultipartFile> entry : files.entrySet()) {
                MultipartFile file = entry.getValue();
                if (file.isEmpty()) continue;
                String ext = file.getOriginalFilename().substring(file.getOriginalFilename().lastIndexOf("."));
                String savedName = UUID.randomUUID().toString() + ext;
                Files.copy(file.getInputStream(), dir.resolve(savedName), StandardCopyOption.REPLACE_EXISTING);
                switch (entry.getKey()) {
                    case "passeport" -> c.setDocPasseport(savedName);
                    case "carteSejour" -> c.setDocCarteSejour(savedName);
                    case "passeportsAssocies" -> c.setDocPasseportsAssocies(savedName);
                    case "casierJudiciaire" -> c.setDocCasierJudiciaire(savedName);
                    case "casierRepresentant" -> c.setDocCasierRepresentant(savedName);
                    case "infosResponsable" -> c.setDocInfosResponsable(savedName);
                }
            }
            commercantService.save(c);
            return ResponseEntity.ok("Documents enregistrés");
        } catch (IOException e) {
            return ResponseEntity.status(500).body("Erreur upload fichier");
        }
    }

    @PatchMapping("/{id}/activate")
    public ResponseEntity<CommercantResponse> activate(@PathVariable Long id) {
        Commercant c = commercantService.findById(id);
        if (c == null) return ResponseEntity.notFound().build();
        c.setStatus("ACTIVE");
        Commercant saved = commercantService.save(c);
        CommercantResponse response = new CommercantResponse(
                saved.getId(), saved.getSociete(), saved.getTypePersonne(),
                saved.getUser() != null ? saved.getUser().getId() : null,
                saved.getNationaliteId(), saved.getBirthDate(), saved.getBirthPlace(),
                saved.getResidenceDate(), saved.getAddress(), saved.getLegalForm(),
                saved.getRepName(), saved.getRepNationality(), saved.getStatus()
        );
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/deactivate")
    public ResponseEntity<CommercantResponse> deactivate(@PathVariable Long id){
        Commercant c = commercantService.findById(id);
        if(c == null) {
            return ResponseEntity.notFound().build();
        }

         c.setStatus("INACTIVE");
        Commercant saved = commercantService.save(c);

         CommercantResponse response = new CommercantResponse(
                saved.getId(),
                saved.getSociete(),
                saved.getTypePersonne(),
                saved.getUser() != null ? saved.getUser().getId() : null,
                saved.getNationaliteId(),
                saved.getBirthDate(),
                saved.getBirthPlace(),
                saved.getResidenceDate(),
                saved.getAddress(),
                saved.getLegalForm(),
                saved.getRepName(),
                saved.getRepNationality(),
                saved.getStatus()
        );

        return ResponseEntity.ok(response);
    }}