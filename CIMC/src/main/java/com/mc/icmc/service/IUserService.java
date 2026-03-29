package com.mc.icmc.service;

import com.mc.icmc.dto.response.UserResponse;
import java.util.List;

public interface IUserService {

     List<UserResponse> findByRole(String role);
    List<UserResponse> findAll();
    UserResponse findById(Long id);

    void delete(Long id);
    UserResponse archive(Long id);

}