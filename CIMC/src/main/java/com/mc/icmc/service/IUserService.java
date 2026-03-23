package com.mc.icmc.service;

import com.mc.icmc.dto.response.UserResponse;
import java.util.List;

public interface IUserService {

    List<UserResponse> findAll();

    UserResponse findById(Long id);

    void delete(Long id);
    UserResponse archive(Long id);
    UserResponse changeRole(Long userId, Long roleId);

}