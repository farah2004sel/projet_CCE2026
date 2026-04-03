package com.mc.icmc.repository;

import com.mc.icmc.domain.Users;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface IUserRepository extends JpaRepository<Users, Long> {

    // Récupérer un user par username
    Optional<Users> findByUserName(String userName);

    // Récupérer un user par email
    Optional<Users> findByUserEmail(String userEmail);

    // Vérifier l'existence par username
    Boolean existsByUserName(String userName);

    // Vérifier l'existence par email
    Boolean existsByUserEmail(String userEmail);

    // Récupérer tous les users actifs triés par ordre décroissant
    @Query("SELECT u FROM Users u WHERE u.userCancel = 0 ORDER BY u.userSortOrder DESC")
    List<Users> findAllActiveUsersOrderBySortOrderDesc();

    // Récupérer le maximum du sortOrder
    @Query("SELECT COALESCE(MAX(u.userSortOrder), 0) FROM Users u")
    int findMaxSortOrder();

    // -----------------------------
    // Nouvelle méthode pour filtrer par rôle
    // -----------------------------
    @Query("SELECT u FROM Users u WHERE u.role.roleName = :role AND u.userCancel = 0 ORDER BY u.userSortOrder DESC")
    List<Users> findUsersByRole(String role);

}