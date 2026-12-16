package com.homecare.connect.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.homecare.connect.domain.Zone;
import com.homecare.connect.repository.ZoneRepository;

/** White-box unit tests for ZoneService (UT-049 to UT-052). */
@ExtendWith(MockitoExtension.class)
class ZoneServiceTest {

    @Mock private ZoneRepository zoneRepository;
    @InjectMocks private ZoneService service;

    private final UUID id = UUID.randomUUID();

    private Zone zone(int number, String name) {
        Zone z = new Zone();
        z.setZoneNumber(number);
        z.setName(name);
        return z;
    }

    // UT-049
    @Test
    void update_notFound() {
        when(zoneRepository.findById(id)).thenReturn(Optional.empty());
        assertEquals("The zone with that id does not exist", service.updateZone(id, zone(1, "Kicukiro")));
        verify(zoneRepository, never()).save(any());
    }

    // UT-050
    @Test
    void update_found() {
        Zone existing = zone(1, "Kicukiro");
        when(zoneRepository.findById(id)).thenReturn(Optional.of(existing));
        assertEquals("Zone updated successfully", service.updateZone(id, zone(2, "Gasabo")));
        assertEquals(2, existing.getZoneNumber());
        assertEquals("Gasabo", existing.getName());
        verify(zoneRepository).save(existing);
    }

    // UT-051
    @Test
    void delete_notFound() {
        when(zoneRepository.findById(id)).thenReturn(Optional.empty());
        assertEquals("The zone with that id does not exist", service.deleteZone(id));
        verify(zoneRepository, never()).deleteById(any());
    }

    // UT-052
    @Test
    void delete_found() {
        when(zoneRepository.findById(id)).thenReturn(Optional.of(zone(1, "Kicukiro")));
        assertEquals("Zone deleted successfully", service.deleteZone(id));
        verify(zoneRepository).deleteById(id);
    }
}
