package com.mc.icmc.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import com.mc.icmc.dto.response.UserResponse;
import com.mc.icmc.service.IUserService;

import java.util.List;
import java.security.Principal;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UsersController {

    private final IUserService userService;

    @GetMapping
    public List<UserResponse> getAllUsers() {
        return userService.findAll();
    }

    @GetMapping("/{id}")
    public UserResponse getUser(@PathVariable Long id) {
        return userService.findById(id);
    }

    @DeleteMapping("/{id}")
    public void deleteUser(@PathVariable Long id) {
        userService.delete(id);
    }

    @PutMapping("/archive/{id}")
    public UserResponse archive(@PathVariable Long id){
        return userService.archive(id);
    }

    @GetMapping("/commercants")
    public List<UserResponse> getAllCommercants() {
        return userService.findByRole("COMMERCANT");
    }

    @GetMapping("/agents")
    public List<UserResponse> getAllAgents() {
        return userService.findByRole("AGENT ADMINISTRATIF");
    }
    @GetMapping("/role")
    public List<UserResponse> getUsersByRole(@RequestParam String role) {
        return userService.findByRole(role);
    }
}