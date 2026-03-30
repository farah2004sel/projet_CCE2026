package com.mc.icmc.controller;

import com.mc.icmc.domain.Admin;
import com.mc.icmc.dto.request.ChangePasswordRequest;
import com.mc.icmc.service.IAdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.mc.icmc.dto.request.LoginRequest;
import java.util.List;
import java.util.Map;
@RestController
@RequestMapping("/api/v1/admins")
@RequiredArgsConstructor
public class AdminController {

    private final IAdminService adminService;


    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        Admin admin = adminService.findByAdminEmail(request.getUsernameOrEmail());

        if (admin == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "Admin introuvable"));
        }

        boolean valid = adminService.checkPassword(admin, request.getPassword());

        if (!valid) {
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "Mot de passe incorrect"));
        }

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Connexion admin réussie",
                "adminEmail", admin.getAdminEmail()
        ));
    }

    // ====================== LECTURE ======================
    @GetMapping
    public ResponseEntity<List<Admin>> getAllAdmins() {
        List<Admin> admins = adminService.findAll();
        return ResponseEntity.ok(admins);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Admin> getAdminById(@PathVariable Long id) {
        Admin admin = adminService.findById(id);
        return ResponseEntity.ok(admin);
    }

    // ====================== ADMIN PASSWORD ======================
    @PutMapping("/change-password")
    public ResponseEntity<?> changePassword(@RequestBody ChangePasswordRequest request) {
        // On peut aussi permettre de changer le mot de passe d'un admin spécifique plus tard
        String adminEmail = "admin@company.com";

        Admin admin = adminService.findByAdminEmail(adminEmail);
        if (admin == null) {
            return ResponseEntity.badRequest().body(
                    Map.of("success", false, "message", "Admin non trouvé")
            );
        }

        adminService.updateAdminPassword(admin.getId(), request.getNewPassword());
        return ResponseEntity.ok(Map.of("success", true, "message", "Mot de passe admin mis à jour avec succès"));
    }

    // ====================== CRÉATION (optionnel et à sécuriser) ======================
    @PostMapping
    public ResponseEntity<Admin> createAdmin(@RequestBody Admin admin) {
        // À sécuriser fortement en production (seulement pour super admin)
        Admin saved = adminService.save(admin);
        return ResponseEntity.ok(saved);
    }

    // ====================== SUPPRESSION (à utiliser avec prudence) ======================
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAdmin(@PathVariable Long id) {
        adminService.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}