package com.mc.icmc.dto.mapper;

import com.mc.icmc.domain.Users;
import com.mc.icmc.dto.request.RegisterEmployeRequest;
import com.mc.icmc.dto.request.RegisterRequest;
import com.mc.icmc.dto.response.UserResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;
import org.mapstruct.ReportingPolicy;

@Mapper(
        componentModel = MappingConstants.ComponentModel.SPRING,
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = {IRolesMapper.class}
)
public interface IUserMapper {

     default Users toEntity(RegisterRequest request) {
        if (request == null) return null;

        Users user = new Users();
        user.setUserName(request.getUsername());
        user.setUserEmail(request.getEmail());
        user.setUserPassword(request.getPassword());
        user.setUserFirstName(request.getFirstName());
        user.setUserLastName(request.getLastName());
        user.setUserPhone(request.getPhone());
        user.setNationaliteId(request.getNationaliteId());
        user.setUserKey(request.getKey());
        user.setUserCode(request.getCode());
        return user;
    }

     default Users registerEmployeToEntity(RegisterEmployeRequest request) {
        if (request == null) return null;

        Users user = new Users();
        user.setUserName(request.getUsername());
        user.setUserEmail(request.getEmail());
        user.setUserPassword(request.getPassword());
        user.setUserFirstName(request.getFirstName());
        user.setUserLastName(request.getLastName());
        user.setUserPhone(request.getPhone());
        user.setUserKey(request.getKey());
        user.setUserCode(request.getCode());
        return user;
    }

     @Mapping(target = "roleName", source = "role.roleName")
    @Mapping(target = "role", source = "role")
    UserResponse toResponse(Users users);
}