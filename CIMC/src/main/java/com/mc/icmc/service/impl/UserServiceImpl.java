package com.mc.icmc.service.impl;

import com.mc.icmc.domain.Users;
import com.mc.icmc.domain.Roles;
import com.mc.icmc.dto.mapper.IUserMapper;
import com.mc.icmc.dto.response.UserResponse;
import com.mc.icmc.repository.IUserRepository;
import com.mc.icmc.repository.IRoleRepository;
import com.mc.icmc.service.IUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements IUserService {

    private final IUserRepository userRepository;
    private final IUserMapper userMapper;
    private final IRoleRepository roleRepository;

     @Override
    public List<UserResponse> findAll() {
        return userRepository.findAll().stream()
                .map(userMapper::toResponse)
                .collect(Collectors.toList());
    }

     @Override
    public UserResponse findById(Long id) {
        Users user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return userMapper.toResponse(user);
    }

     @Override
    public UserResponse archive(Long id){
        Users user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setUserCancel(1);
        return userMapper.toResponse(userRepository.save(user));
    }

     @Override
    public UserResponse changeRole(Long userId, Long roleId){
        Users user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Roles role = roleRepository.findById(roleId)
                .orElseThrow(() -> new RuntimeException("Role not found"));
        user.setRole(role);
        return userMapper.toResponse(userRepository.save(user));
    }

     @Override
    public void delete(Long id) {
        userRepository.deleteById(id);
    }
}