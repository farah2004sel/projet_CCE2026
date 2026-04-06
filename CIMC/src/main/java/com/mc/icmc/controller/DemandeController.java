package com.mc.icmc.controller;
import com.mc.icmc.domain.Demande;

 import com.mc.icmc.domain.Users;
import com.mc.icmc.repository.IUserRepository;
import com.mc.icmc.service.IDemandeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.*;
import org.springframework.http.MediaType;
import java.util.UUID;
import java.util.ArrayList;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import com.mc.icmc.dto.response.DemandeResponse;
import java.util.stream.Collectors;
import org.springframework.security.core.context.SecurityContextHolder;
@RestController
@RequestMapping("/api/v1/requests")
public class DemandeController {

    private final IDemandeService demandeService;
    private final IUserRepository userRepository;

    private final String uploadDir = System.getProperty("user.dir") + "/uploads/demandes/";

    public DemandeController(IDemandeService demandeService, IUserRepository userRepository) {
        this.demandeService = demandeService;
        this.userRepository = userRepository;
    }

     @GetMapping("/user/{userId}")
    public ResponseEntity<List<DemandeResponse>> getRequestsByUser(@PathVariable Long userId) {
        List<DemandeResponse> response = demandeService.findByUserId(userId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

     @GetMapping("/{id}")
    public ResponseEntity<DemandeResponse> getOne(@PathVariable Long id) {
        Demande d = demandeService.findById(id);

        if (d == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(mapToResponse(d));
    }

     @PostMapping(value = "/create/{userId}", consumes = {"multipart/form-data"})
    public ResponseEntity<?> createRequest(
            @PathVariable Long userId,
            @RequestParam("category") String category,
            @RequestParam(value = "cardType", required = false) String cardType,
            @RequestParam("activite") String activite,
            @RequestParam("adresseSiege") String adresseSiege,
            @RequestParam("adresseActivite") String adresseActivite,
            @RequestParam("telephone") String telephone,
            @RequestParam("responsableLegal") String responsableLegal,
            @RequestParam(value = "files", required = false) List<MultipartFile> files
    ) {

        Users user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body("Utilisateur introuvable");
        }

        if (files == null || files.isEmpty()) {
            return ResponseEntity.badRequest().body("Aucun fichier fourni");
        }

        Demande demande = new Demande();
        demande.setUser(user);
        demande.setType(category);
        demande.setCardType(cardType);
        demande.setStatus("En attente");
        demande.setDateAdded(LocalDateTime.now());

        demande.setActivite(activite);
        demande.setAdresseSiege(adresseSiege);
        demande.setAdresseActivite(adresseActivite);
        demande.setTelephone(telephone);
        demande.setResponsableLegal(responsableLegal);

        List<String> encryptedFileNames = new ArrayList<>();

        try {
            Path uploadPath = Paths.get(uploadDir);

            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            for (MultipartFile file : files) {

                if (!"application/pdf".equals(file.getContentType())) {
                    return ResponseEntity.badRequest().body("Format PDF uniquement");
                }

                if (file.getSize() > 2 * 1024 * 1024) {
                    return ResponseEntity.badRequest().body("Taille max 2Mo");
                }

                String extension = file.getOriginalFilename()
                        .substring(file.getOriginalFilename().lastIndexOf("."));

                String encryptedName = UUID.randomUUID().toString() + extension;

                Path filePath = uploadPath.resolve(encryptedName);

                Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

                encryptedFileNames.add(encryptedName);
            }

            demande.setDocumentPaths(String.join(";", encryptedFileNames));

        } catch (IOException e) {
            return ResponseEntity.status(500).body("Erreur upload fichier");
        }

        demande.setReference("REQ-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());

        Demande saved = demandeService.save(demande);

        return ResponseEntity.ok(mapToResponse(saved));
    }


    @PatchMapping("/{id}/cancel")
    public ResponseEntity<?> cancelRequest(@PathVariable Long id) {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Users user;
        if (principal instanceof Users u) {
            user = u;
        } else {
             return ResponseEntity.status(401).body(Map.of("message", "Utilisateur non authentifié"));
        }

        Demande demande = demandeService.findById(id);
        if (demande == null) {
            return ResponseEntity.status(404).body(Map.of("message", "Demande introuvable"));
        }

         if (!demande.getUser().getId().equals(user.getId()) &&
                !"ADMIN".equals(user.getRole().getRoleName())) {
            return ResponseEntity.status(403).body(Map.of("message", "Non autorisé à annuler cette demande"));
        }

        try {
            demandeService.cancelRequest(id);
             return ResponseEntity.ok(Map.of("message", "Demande annulée"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
     @PutMapping("/{id}")
    public ResponseEntity<?> updateDemande(
            @PathVariable Long id,
            @RequestBody Map<String, Object> updates) {

        if (updates == null || updates.isEmpty()) {
            return ResponseEntity.badRequest().body("Aucun champ à modifier");
        }

        try {
            Demande updated = demandeService.updateDemande(id, updates);
            return ResponseEntity.ok(mapToResponse(updated));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

     @GetMapping
    public List<DemandeResponse> getAllRequests() {
        return demandeService.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

     private DemandeResponse mapToResponse(Demande d) {
        return new DemandeResponse(
                d.getId(),
                d.getReference(),
                d.getType(),
                d.getStatus(),
                d.getDateAdded(),
                d.getCardType(),
                d.getDocumentPaths(),
                d.getActivite(),
                d.getAdresseSiege(),
                d.getAdresseActivite(),
                d.getTelephone(),
                d.getResponsableLegal(),
                d.getComiteAvis(),
                d.getDateValidite(),
                d.getDateEmission(),
                d.getNumeroCarte(),
                d.getPdfPath()
        );
    }

    @PutMapping("/admin/{id}/status")
    public ResponseEntity<DemandeResponse> validateRequest(@PathVariable Long id, @RequestBody Map<String,String> body) {
        String status = body.get("status");
        Demande d;
        if ("Validé".equals(status)) {
            d = demandeService.validateRequest(id, body.get("dateValidite"), body.get("dateEmission"));
        } else if ("Refusé".equals(status)) {
            d = demandeService.rejectRequest(id, body.get("reason"));
        } else if ("Informations à vérifier".equals(status)) {
            d = demandeService.sendForReview(id);
        } else if ("Traitement".equals(status)) {
            d = demandeService.setProcessing(id);
        } else {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(mapToResponse(d));
    }

    @GetMapping("/{id}/carte")
    public ResponseEntity<Resource> downloadCarteCommercant(@PathVariable Long id) {
        return downloadCarteById(id);
    }

    @GetMapping("/admin/{id}/carte")
    public ResponseEntity<Resource> downloadCarte(@PathVariable Long id) {
        return downloadCarteById(id);
    }

    private ResponseEntity<Resource> downloadCarteById(Long id) {
        Demande d = demandeService.findById(id);
        if (d == null || d.getPdfPath() == null) return ResponseEntity.notFound().build();
        try {
            Path filePath = Paths.get(System.getProperty("user.dir"), "uploads", "cartes", d.getPdfPath()).normalize();
            Resource resource = new UrlResource(filePath.toUri());
            if (!resource.exists()) return ResponseEntity.notFound().build();
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + d.getPdfPath() + "\"")
                    .contentType(MediaType.APPLICATION_PDF)
                    .body(resource);
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }

    @PutMapping("/admin/{id}/reject")
    public ResponseEntity<DemandeResponse> rejectRequest(@PathVariable Long id, @RequestBody Map<String,String> body) {
        Demande d = demandeService.rejectRequest(id, body.get("reason"));
        return ResponseEntity.ok(mapToResponse(d));
    }
    @GetMapping("/admin")
    public List<DemandeResponse> getAllAdminRequests() {
        return demandeService.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }
    @PutMapping("/{id}/comite-avis")
    public ResponseEntity<?> saveComiteAvis(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {

        Demande d = demandeService.findById(id);
        d.setComiteAvis(body.get("avis"));
        demandeService.save(d);

        return ResponseEntity.ok().build();
    }
    // Dans DemandeController.java
    @GetMapping("/demandes/{filename:.+}")
    public ResponseEntity<Resource> getDocument(@PathVariable String filename, Authentication authentication) {
        // ... ton code de vérification ...

        try {
            Path filePath = Paths.get("uploads/demandes").resolve(filename).normalize();
            Resource resource = new UrlResource(filePath.toUri());

            if (resource.exists() || resource.isReadable()) {
                return ResponseEntity.ok()
                        // "inline" permet l'affichage dans le navigateur au lieu de forcer le téléchargement
                        .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + filename + "\"")
                        .contentType(MediaType.APPLICATION_PDF)
                        .body(resource);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}