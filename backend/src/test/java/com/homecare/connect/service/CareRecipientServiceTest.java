package com.homecare.connect.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.homecare.connect.domain.CareRecipient;
import com.homecare.connect.repository.CareRecipientRepository;
import com.homecare.connect.repository.CaregiverRepository;

/** White-box unit tests for CareRecipientService (UT-043 to UT-048). */
@ExtendWith(MockitoExtension.class)
class CareRecipientServiceTest {

    @Mock private CareRecipientRepository careRecipientRepository;
    @Mock private CaregiverRepository caregiverRepository;
    @InjectMocks private CareRecipientService service;

    private final UUID id = UUID.randomUUID();

    private CareRecipient recipient(String first) {
        CareRecipient r = new CareRecipient();
        r.setFirstName(first);
        r.setLastName("Uwase");
        r.setNationalId("1199080012345678");
        r.setPhone("0788000001");
        r.setAddress("Kimironko, Kigali");
        return r;
    }

    // UT-043
    @Test
    void update_notFound() {
        when(careRecipientRepository.findById(id)).thenReturn(Optional.empty());
        assertEquals("The care recipient with that id does not exist", service.updateCareRecipient(id, recipient("Alice")));
        verify(careRecipientRepository, never()).save(any());
    }

    // UT-044
    @Test
    void update_found() {
        CareRecipient existing = recipient("Alice");
        CareRecipient incoming = recipient("Alicia");
        incoming.setPhone("0788999999");
        when(careRecipientRepository.findById(id)).thenReturn(Optional.of(existing));
        assertEquals("Care recipient updated successfully", service.updateCareRecipient(id, incoming));
        assertEquals("Alicia", existing.getFirstName());
        assertEquals("0788999999", existing.getPhone());
        verify(careRecipientRepository).save(existing);
    }

    // UT-045
    @Test
    void delete_notFound() {
        when(careRecipientRepository.findById(id)).thenReturn(Optional.empty());
        assertEquals("The care recipient with that id does not exist", service.deleteCareRecipient(id));
        verify(careRecipientRepository, never()).deleteById(any());
    }

    // UT-046
    @Test
    void delete_found() {
        when(careRecipientRepository.findById(id)).thenReturn(Optional.of(recipient("Alice")));
        assertEquals("Care recipient deleted successfully", service.deleteCareRecipient(id));
        verify(careRecipientRepository).deleteById(id);
    }

    // UT-047
    @Test
    void ofCaregiver_caregiverMissing() {
        when(caregiverRepository.existsById(id)).thenReturn(false);
        assertTrue(service.getCareRecipientsOfCaregiver(id).isEmpty());
        verify(careRecipientRepository, never()).findCareRecipientsOfCaregiver(any());
    }

    // UT-048
    @Test
    void ofCaregiver_found() {
        List<CareRecipient> list = List.of(recipient("Alice"));
        when(caregiverRepository.existsById(id)).thenReturn(true);
        when(careRecipientRepository.findCareRecipientsOfCaregiver(id)).thenReturn(list);
        Optional<List<CareRecipient>> result = service.getCareRecipientsOfCaregiver(id);
        assertTrue(result.isPresent());
        assertSame(list, result.get());
    }
}
