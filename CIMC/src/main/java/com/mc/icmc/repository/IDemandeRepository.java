package com.mc.icmc.repository;

import com.mc.icmc.domain.Demande;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
 import java.util.List;
import java.util.Optional;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Query;

@Repository
public interface IDemandeRepository extends JpaRepository<Demande, Long> {
    List<Demande> findByUser_Id(Long userId);
    Optional<Demande> findTopByUser_IdOrderByDateAddedDesc(Long userId);
    @Query("SELECT d FROM Demande d WHERE d.documentPaths LIKE %:filename%")
    Optional<Demande> findByDocument(@Param("filename") String filename);

}
