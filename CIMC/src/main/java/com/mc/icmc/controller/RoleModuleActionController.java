package com.mc.icmc.controller;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import lombok.RequiredArgsConstructor;
import com.mc.icmc.repository.IRoleModuleActionRepository;
import com.mc.icmc.domain.RoleModuleAction;
@RestController
@RequestMapping("/api/v1/role-module-actions")
@RequiredArgsConstructor
public class RoleModuleActionController {

    private final IRoleModuleActionRepository repository;
    @PostMapping("/")
    public RoleModuleAction save(@RequestBody RoleModuleAction rma){
        return repository.save(rma);
    }
}
