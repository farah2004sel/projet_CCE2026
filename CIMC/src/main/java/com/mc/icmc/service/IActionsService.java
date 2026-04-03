package com.mc.icmc.service;

import com.mc.icmc.dto.request.ActionsRequest;
import com.mc.icmc.dto.request.LogUserRequest;
import com.mc.icmc.dto.response.ActionsResponse;

import java.util.List;
import java.util.UUID;

public interface IActionsService {

     ActionsResponse createAction(ActionsRequest request);

     ActionsResponse updateAction(Long actionId, ActionsRequest request);

     ActionsResponse getActionById(Long actionId);


     List<ActionsResponse> getAllActions();

     void deleteAction(Long actionId);
}
