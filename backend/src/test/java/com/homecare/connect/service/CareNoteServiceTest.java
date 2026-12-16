package com.homecare.connect.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.homecare.connect.domain.CareNote;
import com.homecare.connect.domain.HomeVisit;
import com.homecare.connect.domain.VisitStatus;
import com.homecare.connect.repository.CareNoteRepository;
import com.homecare.connect.repository.HomeVisitRepository;

/** White-box unit tests for CareNoteService (UT-022 to UT-027). */
@ExtendWith(MockitoExtension.class)
class CareNoteServiceTest {

    @Mock private CareNoteRepository careNoteRepository;
    @Mock private HomeVisitRepository homeVisitRepository;
    @InjectMocks private CareNoteService service;

    private final UUID visitId = UUID.randomUUID();

    private HomeVisit visit(VisitStatus status) {
        HomeVisit v = new HomeVisit();
        v.setId(visitId);
        v.setStatus(status);
        return v;
    }

    // UT-022
    @Test
    void createNote_visitNotFound() {
        when(homeVisitRepository.findById(visitId)).thenReturn(Optional.empty());
        assertEquals("The home visit with that id does not exist", service.createCareNote(visitId, new CareNote()));
        verify(careNoteRepository, never()).save(any());
    }

    // UT-023
    @Test
    void createNote_visitNotVisited() {
        when(homeVisitRepository.findById(visitId)).thenReturn(Optional.of(visit(VisitStatus.ASSIGNED)));
        assertEquals("Care notes are only for VISITED home visits", service.createCareNote(visitId, new CareNote()));
        verify(careNoteRepository, never()).save(any());
    }

    // UT-024
    @Test
    void createNote_visited_saved() {
        HomeVisit v = visit(VisitStatus.VISITED);
        when(homeVisitRepository.findById(visitId)).thenReturn(Optional.of(v));
        assertEquals("Care note saved successfully", service.createCareNote(visitId, new CareNote()));
        ArgumentCaptor<CareNote> captor = ArgumentCaptor.forClass(CareNote.class);
        verify(careNoteRepository).save(captor.capture());
        assertEquals(LocalDate.now(), captor.getValue().getNotedDate());
        assertSame(v, captor.getValue().getHomeVisit());
    }

    // UT-025
    @Test
    void history_delegatesToRepository() {
        List<CareNote> expected = List.of(new CareNote());
        when(careNoteRepository.findByHomeVisitCareRecipientNationalIdOrderByNotedDateDesc("1199")).thenReturn(expected);
        assertSame(expected, service.getCareNotesByRecipientNationalId("1199"));
    }

    // UT-026
    @Test
    void deleteNote_notFound() {
        UUID id = UUID.randomUUID();
        when(careNoteRepository.findById(id)).thenReturn(Optional.empty());
        assertEquals("The care note with that id does not exist", service.deleteCareNote(id));
        verify(careNoteRepository, never()).deleteById(any());
    }

    // UT-027
    @Test
    void deleteNote_success() {
        UUID id = UUID.randomUUID();
        when(careNoteRepository.findById(id)).thenReturn(Optional.of(new CareNote()));
        assertEquals("Care note deleted successfully", service.deleteCareNote(id));
        verify(careNoteRepository).deleteById(id);
    }
}
