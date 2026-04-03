package com.mc.icmc.config;

import com.mc.icmc.domain.Roles;
import com.mc.icmc.domain.Users;
import com.mc.icmc.repository.IRoleRepository;
import com.mc.icmc.repository.IUserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.ArrayList;

@Component
@RequiredArgsConstructor
public class Admin implements ApplicationRunner {

    private static final Logger logger = LoggerFactory.getLogger(Admin.class);

    private final IUserRepository userRepository;
    private final IRoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

     private static final String ADMIN_PASSWORD = "C0rteCommercontEtranger@admin";

    @Override
    public void run(ApplicationArguments args) {

        String adminEmail = "admin@company.com";

         Users existingAdmin = userRepository.findByUserEmail(adminEmail).orElse(null);

        if (existingAdmin != null) {
             existingAdmin.setUserPassword(passwordEncoder.encode(ADMIN_PASSWORD));
            userRepository.save(existingAdmin);
            logger.info("Admin déjà existant, mot de passe mis à jour avec succès.");
            return;
        }

         Roles adminRole = roleRepository.findByRoleName("ADMIN")
                .orElseGet(() -> {
                    Roles r = new Roles();
                    r.setRoleName("ADMIN");
                    r.setRoleSortOrder(1);
                    r.setRolePublished(1);
                    r.setRoleModuleActions(new ArrayList<>());
                    return roleRepository.save(r);
                });

        Users admin = new Users();
        admin.setUserName("admin");
        admin.setUserEmail(adminEmail);
        admin.setUserPassword(passwordEncoder.encode(ADMIN_PASSWORD));
        admin.setRole(adminRole);
        admin.setUserPublished(1);

        userRepository.save(admin);
        logger.info("Admin créé avec succès et mot de passe défini.");
    }
}