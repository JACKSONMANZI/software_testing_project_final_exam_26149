package com.homecare.connect.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.homecare.connect.domain.CareRecipient;
import com.homecare.connect.domain.Caregiver;
import com.homecare.connect.domain.HomeVisit;
import com.homecare.connect.domain.VisitStatus;
import com.homecare.connect.repository.CareNoteRepository;
import com.homecare.connect.repository.HomeVisitRepository;

/** White-box unit tests for HomeVisitService (UT-001 to UT-021). Repositories are mocked. */
@ExtendWith(MockitoExtension.class)
class HomeVisitServiceTest {

    @Mock private HomeVisitRepository homeVisitRepository;
    @Mock private CareNoteRepository careNoteRepository;
    @InjectMocks private HomeVisitService service;

    private final UUID visitId = UUID.randomUUID();
    private final UUID caregiverId = UUID.randomUUID();

    private HomeVisit newVisit(LocalDate date) {
        HomeVisit v = new HomeVisit();
        v.setVisitDate(date);
        v.setCareType("Bathing");
        v.setHours(2);
        v.setCareRecipient(new CareRecipient());
        Caregiver c = new Caregiver();
        c.setId(caregiverId);
        v.setCaregiver(c);
        return v;
    }

    private HomeVisit existingVisit(VisitStatus status) {
        HomeVisit v = newVisit(LocalDate.now().plusDays(1));
        v.setId(visitId);
        v.setStatus(status);
        return v;
    }

    // UT-001
    @Test
    void createVisit_missingDate() {
        HomeVisit v = newVisit(null);
        assertEquals("Visit date, care recipient and caregiver are required", service.createHomeVisit(v));
        verify(homeVisitRepository, never()).save(any());
    }

    // UT-002
    @Test
    void createVisit_missingRecipient() {
        HomeVisit v = newVisit(LocalDate.now().plusDays(1));
        v.setCareRecipient(null);
        assertEquals("Visit date, care recipient and caregiver are required", service.createHomeVisit(v));
        verify(homeVisitRepository, never()).save(any());
    }

    // UT-003
    @Test
    void createVisit_missingCaregiver() {
        HomeVisit v = newVisit(LocalDate.now().plusDays(1));
        v.setCaregiver(null);
        assertEquals("Visit date, care recipient and caregiver are required", service.createHomeVisit(v));
        verify(homeVisitRepository, never()).save(any());
    }

    // UT-004
    @Test
    void createVisit_pastDate() {
        HomeVisit v = newVisit(LocalDate.now().minusDays(1));
        assertEquals("Home visit date cannot be in the past", service.createHomeVisit(v));
        verify(homeVisitRepository, never()).save(any());
    }

    // UT-005
    @Test
    void createVisit_caregiverConflict() {
        LocalDate date = LocalDate.now().plusDays(2);
        when(homeVisitRepository.existsByCaregiverIdAndVisitDate(caregiverId, date)).thenReturn(true);
        assertEquals("Caregiver already has a home visit on that date", service.createHomeVisit(newVisit(date)));
        verify(homeVisitRepository, never()).save(any());
    }

    // UT-006
    @Test
    void createVisit_valid_setsRequestedAndSaves() {
        LocalDate date = LocalDate.now().plusDays(2);
        when(homeVisitRepository.existsByCaregiverIdAndVisitDate(caregiverId, date)).thenReturn(false);
        assertEquals("Home visit saved successfully", service.createHomeVisit(newVisit(date)));
        ArgumentCaptor<HomeVisit> captor = ArgumentCaptor.forClass(HomeVisit.class);
        verify(homeVisitRepository).save(captor.capture());
        assertEquals(VisitStatus.REQUESTED, captor.getValue().getStatus());
    }

    // UT-007
    @Test
    void createVisit_today_isAccepted() {
        LocalDate today = LocalDate.now();
        when(homeVisitRepository.existsByCaregiverIdAndVisitDate(caregiverId, today)).thenReturn(false);
        assertEquals("Home visit saved successfully", service.createHomeVisit(newVisit(today)));
    }

    // UT-008
    @Test
    void changeStatus_notFound() {
        when(homeVisitRepository.findById(visitId)).thenReturn(Optional.empty());
        assertEquals("The home visit with that id does not exist", service.changeStatus(visitId, VisitStatus.ASSIGNED));
    }

    // UT-009
    @Test
    void changeStatus_requestedToAssigned() {
        HomeVisit v = existingVisit(VisitStatus.REQUESTED);
        when(homeVisitRepository.findById(visitId)).thenReturn(Optional.of(v));
        assertEquals("Status changed successfully", service.changeStatus(visitId, VisitStatus.ASSIGNED));
        assertEquals(VisitStatus.ASSIGNED, v.getStatus());
        verify(homeVisitRepository).save(v);
    }

    // UT-010
    @Test
    void changeStatus_requestedToDeclined() {
        HomeVisit v = existingVisit(VisitStatus.REQUESTED);
        when(homeVisitRepository.findById(visitId)).thenReturn(Optional.of(v));
        assertEquals("Status changed successfully", service.changeStatus(visitId, VisitStatus.DECLINED));
        assertEquals(VisitStatus.DECLINED, v.getStatus());
        verify(homeVisitRepository).save(v);
    }

    // UT-011
    @Test
    void changeStatus_requestedToVisited_rejected() {
        HomeVisit v = existingVisit(VisitStatus.REQUESTED);
        when(homeVisitRepository.findById(visitId)).thenReturn(Optional.of(v));
        assertEquals("Cannot change status from REQUESTED to VISITED", service.changeStatus(visitId, VisitStatus.VISITED));
        assertEquals(VisitStatus.REQUESTED, v.getStatus());
        verify(homeVisitRepository, never()).save(any());
    }

    // UT-012
    @Test
    void changeStatus_assignedToVisited() {
        HomeVisit v = existingVisit(VisitStatus.ASSIGNED);
        when(homeVisitRepository.findById(visitId)).thenReturn(Optional.of(v));
        assertEquals("Status changed successfully", service.changeStatus(visitId, VisitStatus.VISITED));
        assertEquals(VisitStatus.VISITED, v.getStatus());
        verify(homeVisitRepository).save(v);
    }

    // UT-013
    @Test
    void changeStatus_assignedToDeclined() {
        HomeVisit v = existingVisit(VisitStatus.ASSIGNED);
        when(homeVisitRepository.findById(visitId)).thenReturn(Optional.of(v));
        assertEquals("Status changed successfully", service.changeStatus(visitId, VisitStatus.DECLINED));
        assertEquals(VisitStatus.DECLINED, v.getStatus());
        verify(homeVisitRepository).save(v);
    }

    // UT-014
    @Test
    void changeStatus_assignedToRequested_rejected() {
        HomeVisit v = existingVisit(VisitStatus.ASSIGNED);
        when(homeVisitRepository.findById(visitId)).thenReturn(Optional.of(v));
        assertEquals("Cannot change status from ASSIGNED to REQUESTED", service.changeStatus(visitId, VisitStatus.REQUESTED));
        verify(homeVisitRepository, never()).save(any());
    }

    // UT-015
    @Test
    void changeStatus_visitedIsFinal() {
        HomeVisit v = existingVisit(VisitStatus.VISITED);
        when(homeVisitRepository.findById(visitId)).thenReturn(Optional.of(v));
        assertEquals("Cannot change status from VISITED to DECLINED", service.changeStatus(visitId, VisitStatus.DECLINED));
        verify(homeVisitRepository, never()).save(any());
    }

    // UT-016
    @Test
    void changeStatus_declinedIsFinal() {
        HomeVisit v = existingVisit(VisitStatus.DECLINED);
        when(homeVisitRepository.findById(visitId)).thenReturn(Optional.of(v));
        assertEquals("Cannot change status from DECLINED to ASSIGNED", service.changeStatus(visitId, VisitStatus.ASSIGNED));
        verify(homeVisitRepository, never()).save(any());
    }

    // UT-017
    @Test
    void deleteVisit_notFound() {
        when(homeVisitRepository.findById(visitId)).thenReturn(Optional.empty());
        assertEquals("The home visit with that id does not exist", service.deleteHomeVisit(visitId));
        verify(homeVisitRepository, never()).deleteById(any());
    }

    // UT-018
    @Test
    void deleteVisit_hasNotes() {
        HomeVisit v = existingVisit(VisitStatus.VISITED);
        when(homeVisitRepository.findById(visitId)).thenReturn(Optional.of(v));
        when(careNoteRepository.existsByHomeVisit(v)).thenReturn(true);
        assertEquals("That home visit has care notes, delete them first", service.deleteHomeVisit(visitId));
        verify(homeVisitRepository, never()).deleteById(any());
    }

    // UT-019
    @Test
    void deleteVisit_success() {
        HomeVisit v = existingVisit(VisitStatus.REQUESTED);
        when(homeVisitRepository.findById(visitId)).thenReturn(Optional.of(v));
        when(careNoteRepository.existsByHomeVisit(v)).thenReturn(false);
        assertEquals("Home visit deleted successfully", service.deleteHomeVisit(visitId));
        verify(homeVisitRepository).deleteById(visitId);
    }

    // UT-020
    @Test
    void updateVisit_notFound() {
        when(homeVisitRepository.findById(visitId)).thenReturn(Optional.empty());
        assertEquals("The home visit with that id does not exist", service.updateHomeVisit(visitId, newVisit(LocalDate.now())));
        verify(homeVisitRepository, never()).save(any());
    }

    // UT-021
    @Test
    void updateVisit_copiesFields() {
        HomeVisit existing = existingVisit(VisitStatus.REQUESTED);
        when(homeVisitRepository.findById(visitId)).thenReturn(Optional.of(existing));
        HomeVisit incoming = newVisit(LocalDate.now().plusDays(5));
        incoming.setHours(3);
        incoming.setCareType("Wound care");
        incoming.setStatus(VisitStatus.REQUESTED);
        assertEquals("Home visit updated successfully", service.updateHomeVisit(visitId, incoming));
        ArgumentCaptor<HomeVisit> captor = ArgumentCaptor.forClass(HomeVisit.class);
        verify(homeVisitRepository).save(captor.capture());
        assertEquals(3, captor.getValue().getHours());
        assertEquals("Wound care", captor.getValue().getCareType());
        assertEquals(LocalDate.now().plusDays(5), captor.getValue().getVisitDate());
    }
}
