package com.mc.icmc.domain;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import lombok.ToString;

@Entity
@Data
@AllArgsConstructor
@ToString(exclude = "roleModuleActions")
@NoArgsConstructor
@Table(name = "roles")
public class Roles implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "role_id")
    private Long roleId;

    @NotBlank
    @Size(max = 100)
    @Column(name = "role_name", nullable = false, length = 100)
    private String roleName;

    @Column(name = "role_sort_order")
    private int roleSortOrder;

    @Column(name = "role_cancel")
    private int roleCancel = 0;

    @Column(name = "role_date_added")
    private LocalDate roleDateAdded;

    @Column(name = "role_date_edit")
    private LocalDate roleDateEdit;

    @Column(name = "role_published")
    private int rolePublished;

    @Column(name = "parent_id")
    private Long parentId;


    // Relation Rôle → Module → Action via RoleModuleAction
    @OneToMany(mappedBy = "role", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<RoleModuleAction> roleModuleActions = new ArrayList<>();

}
