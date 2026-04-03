package com.mc.icmc.controller;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.Cookie;
import com.mc.icmc.dto.request.ActionsRequest;
import com.mc.icmc.dto.request.LoginRequest;
import com.mc.icmc.dto.request.RegisterEmployeRequest;
import com.mc.icmc.dto.request.RegisterRequest;
import com.mc.icmc.dto.response.ActionsResponse;
import com.mc.icmc.dto.response.LoginResponse;
import com.mc.icmc.dto.response.RegisterResponse;
import com.mc.icmc.dto.response.UserResponse;
import com.mc.icmc.service.IAuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.mc.icmc.dto.request.VerifyEmailRequest;
import java.util.List;
import java.util.Map;
import com.mc.icmc.domain.Users;
@RequiredArgsConstructor
@RestController
@RequestMapping("/api/v1/auth")
@Slf4j
public class AuthController {

    private final IAuthService authService;

    /**
     * Endpoint pour l'enregistrement d'un nouvel utilisateur.
     *
     * @param registerRequest les informations de l'utilisateur à enregistrer
     * @return RegisterResponse avec les informations de l'utilisateur créé
     */
    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> register(@Valid @RequestBody RegisterRequest registerRequest) {
        RegisterResponse response = authService.register(registerRequest);
        return ResponseEntity.ok(response);
    }
    @PostMapping("/verify-account")
    public ResponseEntity<?> verifyAccount(@RequestBody VerifyEmailRequest request) {

        boolean isVerified = authService.verifyConfirmeCompte(request.getEmail(), request.getCode());

        if(isVerified){
            return ResponseEntity.ok().body(
                    Map.of("success", true, "message", "Compte confirmé avec succès")
            );
        }else{
            return ResponseEntity.badRequest().body(
                    Map.of("success", false, "message", "Code invalide ou expiré")
            );
        }
    }
    @PostMapping("/resend-code")
    public ResponseEntity<?> resendCode(@RequestBody Map<String,String> request) {

        String email = request.get("email");

        authService.resendVerificationCode(email);

        return ResponseEntity.ok(
                Map.of("success", true, "message", "Un nouveau code a été envoyé")
        );
    }

    /**
     * Endpoint pour la connexion d'un utilisateur.
     *
     * @param loginRequest les informations de connexion (username/email + mot de passe)
     * @return LoginResponse avec le token JWT et les informations utilisateur
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest loginRequest, HttpServletResponse response) {
        LoginResponse loginResponse = authService.login(loginRequest);

         Cookie jwtCookie = new Cookie("jwt", loginResponse.token());
        jwtCookie.setHttpOnly(true);
        jwtCookie.setSecure(true);
        jwtCookie.setPath("/");
        jwtCookie.setMaxAge(24 * 60 * 60);

        response.addCookie(jwtCookie);

        return ResponseEntity.ok(loginResponse);
    }

     @GetMapping("/users")
    public List<UserResponse> getAllUsers() {
        return authService.getAllUsersOrderBySortOrderDesc();
    }


    /**
     * Archie user existante.
     *
     * @param id       l'identifiant d User
     * @return user mise à jour
     */
    @PutMapping("/archive/{id}")
    public ResponseEntity<UserResponse> archiveUserById(
            @PathVariable Long id) {
        UserResponse response = authService.archiveUserById(id);
        return ResponseEntity.ok(response);
    }

     @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestParam String email) {

        authService.forgotPassword(email);

        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "message", "Code envoyé à votre email"
                )
        );
    }

    @PostMapping("/verify-key")
    public ResponseEntity<?> verifyKey(@RequestParam String email, @RequestParam String key) {
        boolean isValid = authService.verifyResetKey(email, key);
        return ResponseEntity.ok(isValid ? "Clé valide." : "Clé invalide.");
    }
    public static class ChangePasswordRequest {
        public String newPassword;
    }
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(
            @RequestParam String email,
            @RequestParam String key,
            @RequestParam String newPassword
    ) {

        authService.resetPassword(email, key, newPassword);

        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "message", "Mot de passe réinitialisé avec succès"
                )
        );
    }@PutMapping("/change-admin-password")
    public ResponseEntity<?> changeAdminPassword(@RequestBody ChangePasswordRequest request) {
        String adminEmail = "admin@company.com";
        Users admin = authService.getUserByEmail(adminEmail);

        if (admin == null) {
            return ResponseEntity.badRequest().body(
                    Map.of("success", false, "message", "Admin non trouvé")
            );
        }

        authService.updatePassword(admin.getId(), request.newPassword);

        return ResponseEntity.ok(
                Map.of("success", true, "message", "Mot de passe admin mis à jour avec succès")
        );
    }
    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletResponse response) {
        Cookie cookie = new Cookie("jwt", null);
        cookie.setHttpOnly(true);
        cookie.setSecure(true);
        cookie.setPath("/");
        cookie.setMaxAge(0);
        response.addCookie(cookie);

        return ResponseEntity.ok(
                Map.of("success", true, "message", "Déconnexion réussie")
        );
    }
}
