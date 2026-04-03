package com.mc.icmc.service;

import com.itextpdf.text.*;
import com.itextpdf.text.pdf.*;
import com.mc.icmc.domain.Demande;
import org.springframework.stereotype.Service;

import java.io.*;
import java.nio.file.*;

@Service
public class PdfCardService {

    private static final BaseColor PRIMARY   = new BaseColor(220, 53, 69);
    private static final BaseColor DARK      = new BaseColor(33,  37,  41);
    private static final BaseColor LIGHT_BG  = new BaseColor(248, 249, 250);
    private static final BaseColor BORDER    = new BaseColor(200, 200, 200);

    private final String uploadDir = System.getProperty("user.dir") + "/uploads/cartes/";

    public String generateCard(Demande demande) throws IOException, DocumentException {
        Files.createDirectories(Paths.get(uploadDir));
        String filename = "carte-" + demande.getNumeroCarte() + ".pdf";
        String filePath = uploadDir + filename;

        Document doc = new Document(PageSize.A4, 50, 50, 50, 50);
        PdfWriter writer = PdfWriter.getInstance(doc, new FileOutputStream(filePath));
        doc.open();

        addCardContent(doc, writer, demande);

        doc.close();
        return filename;
    }

    private void addCardContent(Document doc, PdfWriter writer, Demande d) throws DocumentException {
        String fullName = d.getUser() != null
                ? (d.getUser().getUserFirstName() + " " + d.getUser().getUserLastName()).trim()
                : "N/A";

        // ── HEADER BANNER ────────────────────────────────────────────────
        PdfContentByte cb = writer.getDirectContent();
        Rectangle header = new Rectangle(50, 760, 545, 820);
        header.setBackgroundColor(PRIMARY);
        cb.rectangle(header);

        Font titleFont = new Font(Font.FontFamily.HELVETICA, 18, Font.BOLD, BaseColor.WHITE);
        Font subFont   = new Font(Font.FontFamily.HELVETICA, 10, Font.NORMAL, new BaseColor(255, 200, 200));

        Paragraph headerTitle = new Paragraph("CARTE COMMERÇANT ÉTRANGER", titleFont);
        headerTitle.setAlignment(Element.ALIGN_CENTER);
        headerTitle.setSpacingBefore(10);
        doc.add(headerTitle);

        Paragraph headerSub = new Paragraph("République Tunisienne – Ministère du Commerce", subFont);
        headerSub.setAlignment(Element.ALIGN_CENTER);
        doc.add(headerSub);

        doc.add(Chunk.NEWLINE);

        // ── CARD NUMBER ───────────────────────────────────────────────────
        Font cardNumFont = new Font(Font.FontFamily.COURIER, 14, Font.BOLD, PRIMARY);
        Paragraph numPara = new Paragraph("N° " + d.getNumeroCarte(), cardNumFont);
        numPara.setAlignment(Element.ALIGN_CENTER);
        numPara.setSpacingBefore(8);
        doc.add(numPara);

        addSeparator(doc, cb);

        // ── SECTION: IDENTITÉ ─────────────────────────────────────────────
        addSectionTitle(doc, "INFORMATIONS DU COMMERÇANT");
        addField(doc, "Nom complet",         fullName);
        addField(doc, "Email",               d.getUser() != null ? d.getUser().getUserEmail() : "N/A");
        addField(doc, "Téléphone",           d.getTelephone() != null ? d.getTelephone() : "N/A");
        addField(doc, "Type",                d.getType() != null ? d.getType() : "N/A");
        addField(doc, "Type de carte",       d.getCardType() != null ? d.getCardType() : "N/A");
        addField(doc, "Responsable légal",   d.getResponsableLegal() != null ? d.getResponsableLegal() : "N/A");

        doc.add(Chunk.NEWLINE);

        // ── SECTION: INFORMATIONS COMMERCIALES ───────────────────────────
        addSectionTitle(doc, "INFORMATIONS COMMERCIALES");
        addField(doc, "Activité",            d.getActivite() != null ? d.getActivite() : "N/A");
        addField(doc, "Adresse du siège",    d.getAdresseSiege() != null ? d.getAdresseSiege() : "N/A");
        addField(doc, "Adresse d'activité",  d.getAdresseActivite() != null ? d.getAdresseActivite() : "N/A");

        doc.add(Chunk.NEWLINE);

        // ── SECTION: AVIS DU COMITÉ ───────────────────────────────────────
        addSectionTitle(doc, "AVIS DU COMITÉ");
        addField(doc, "Avis", d.getComiteAvis() != null ? d.getComiteAvis() : "—");

        doc.add(Chunk.NEWLINE);

        // ── SECTION: VALIDITÉ ─────────────────────────────────────────────
        addSectionTitle(doc, "VALIDITÉ DE LA CARTE");
        addField(doc, "Date d'émission",     d.getDateEmission() != null ? d.getDateEmission() : "N/A");
        addField(doc, "Date de validité",    d.getDateValidite() != null ? d.getDateValidite() : "N/A");
        addField(doc, "Référence demande",   d.getReference());
        addField(doc, "Statut",              "CARTE PRÊTE");

        addSeparator(doc, cb);

        // ── FOOTER ────────────────────────────────────────────────────────
        Font footerFont = new Font(Font.FontFamily.HELVETICA, 8, Font.ITALIC, BaseColor.GRAY);
        Paragraph footer = new Paragraph(
            "Ce document est officiel et délivré par le système de gestion des cartes commerçants. " +
            "Toute falsification est passible de poursuites judiciaires.", footerFont);
        footer.setAlignment(Element.ALIGN_CENTER);
        footer.setSpacingBefore(6);
        doc.add(footer);
    }

    private void addSectionTitle(Document doc, String title) throws DocumentException {
        Font f = new Font(Font.FontFamily.HELVETICA, 11, Font.BOLD, PRIMARY);
        Paragraph p = new Paragraph(title, f);
        p.setSpacingBefore(10);
        p.setSpacingAfter(4);
        doc.add(p);
    }

    private void addField(Document doc, String label, String value) throws DocumentException {
        Font labelFont = new Font(Font.FontFamily.HELVETICA, 9, Font.BOLD, DARK);
        Font valueFont = new Font(Font.FontFamily.HELVETICA, 9, Font.NORMAL, DARK);
        Paragraph p = new Paragraph();
        p.add(new Chunk(label + ": ", labelFont));
        p.add(new Chunk(value, valueFont));
        p.setSpacingAfter(3);
        doc.add(p);
    }

    private void addSeparator(Document doc, PdfContentByte cb) throws DocumentException {
        doc.add(Chunk.NEWLINE);
    }
}
