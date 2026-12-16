package com.homecare.connect.dashboard;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.homecare.connect.domain.VisitStatus;
import com.homecare.connect.domain.Zone;
import com.homecare.connect.repository.CareNoteRepository;
import com.homecare.connect.repository.CareRecipientRepository;
import com.homecare.connect.repository.CaregiverRepository;
import com.homecare.connect.repository.HomeVisitRepository;
import com.homecare.connect.repository.ZoneRepository;

/** White-box unit test for DashboardService (UT-057). */
@ExtendWith(MockitoExtension.class)
class DashboardServiceTest {

    @Mock private CareRecipientRepository careRecipientRepository;
    @Mock private CaregiverRepository caregiverRepository;
    @Mock private ZoneRepository zoneRepository;
    @Mock private HomeVisitRepository homeVisitRepository;
    @Mock private CareNoteRepository careNoteRepository;
    @InjectMocks private DashboardService service;

    // UT-057
    @Test
    void summary_aggregatesRepositories() {
        when(careRecipientRepository.count()).thenReturn(3L);
        when(caregiverRepository.count()).thenReturn(2L);
        when(zoneRepository.findFreeZones()).thenReturn(List.of(new Zone(), new Zone()));
        when(homeVisitRepository.countByVisitDate(any(LocalDate.class))).thenReturn(4L);
        when(homeVisitRepository.countByStatus(VisitStatus.REQUESTED)).thenReturn(5L);
        when(careNoteRepository.count()).thenReturn(6L);

        Map<String, Long> summary = service.getDashboardSummary();

        assertEquals(3L, summary.get("careRecipients"));
        assertEquals(2L, summary.get("caregivers"));
        assertEquals(2L, summary.get("freeZones"));
        assertEquals(4L, summary.get("visitsToday"));
        assertEquals(5L, summary.get("requested"));
        assertEquals(6L, summary.get("careNotes"));
    }
}
