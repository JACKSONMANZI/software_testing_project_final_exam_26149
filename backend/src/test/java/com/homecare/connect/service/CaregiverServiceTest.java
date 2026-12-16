package com.homecare.connect.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.homecare.connect.domain.CareSkill;
import com.homecare.connect.domain.Caregiver;
import com.homecare.connect.domain.Zone;
import com.homecare.connect.repository.CareSkillRepository;
import com.homecare.connect.repository.CaregiverRepository;
import com.homecare.connect.repository.ZoneRepository;

/** White-box unit tests for CaregiverService (UT-028 to UT-041). */
@ExtendWith(MockitoExtension.class)
class CaregiverServiceTest {

    @Mock private CaregiverRepository caregiverRepository;
    @Mock private ZoneRepository zoneRepository;
    @Mock private CareSkillRepository careSkillRepository;
    @InjectMocks private CaregiverService service;

    private final UUID cid = UUID.randomUUID();
    private final UUID sid = UUID.randomUUID();

    private Caregiver caregiver() {
        Caregiver c = new Caregiver();
        c.setId(cid);
        c.setFirstName("Grace");
        c.setLastName("Mukamana");
        c.setPhone("0788000002");
        return c;
    }

    private Zone zone(int number) {
        Zone z = new Zone();
        z.setId(UUID.randomUUID());
        z.setZoneNumber(number);
        z.setName("Zone " + number);
        return z;
    }

    private CareSkill skill(UUID id) {
        CareSkill s = new CareSkill();
        s.setId(id);
        s.setName("Elderly care");
        return s;
    }

    // UT-028
    @Test
    void changeZone_caregiverNotFound() {
        when(caregiverRepository.findById(cid)).thenReturn(Optional.empty());
        assertEquals("The caregiver with that id does not exist", service.changeCaregiverZone(cid, 1));
    }

    // UT-029
    @Test
    void changeZone_zoneNotFound() {
        when(caregiverRepository.findById(cid)).thenReturn(Optional.of(caregiver()));
        when(zoneRepository.findByZoneNumber(9)).thenReturn(Optional.empty());
        assertEquals("The zone with that zoneNumber does not exist", service.changeCaregiverZone(cid, 9));
    }

    // UT-030
    @Test
    void changeZone_takenByOther() {
        Caregiver c = caregiver();
        c.setZone(zone(1));
        Zone target = zone(2);
        when(caregiverRepository.findById(cid)).thenReturn(Optional.of(c));
        when(zoneRepository.findByZoneNumber(2)).thenReturn(Optional.of(target));
        when(caregiverRepository.existsByZone(target)).thenReturn(true);
        assertEquals("That zone is taken by another caregiver", service.changeCaregiverZone(cid, 2));
        verify(caregiverRepository, never()).save(any());
    }

    // UT-031
    @Test
    void changeZone_alreadyInThatZone_allowed() {
        Zone target = zone(2);
        Caregiver c = caregiver();
        c.setZone(target);
        when(caregiverRepository.findById(cid)).thenReturn(Optional.of(c));
        when(zoneRepository.findByZoneNumber(2)).thenReturn(Optional.of(target));
        when(caregiverRepository.existsByZone(target)).thenReturn(true);
        assertEquals("Zone changed successfully", service.changeCaregiverZone(cid, 2));
    }

    // UT-032
    @Test
    void changeZone_freeZone() {
        Caregiver c = caregiver();
        Zone target = zone(3);
        when(caregiverRepository.findById(cid)).thenReturn(Optional.of(c));
        when(zoneRepository.findByZoneNumber(3)).thenReturn(Optional.of(target));
        when(caregiverRepository.existsByZone(target)).thenReturn(false);
        assertEquals("Zone changed successfully", service.changeCaregiverZone(cid, 3));
        assertSame(target, c.getZone());
        verify(caregiverRepository).save(c);
    }

    // UT-033
    @Test
    void changeZone_noCurrentZone_takenByOther() {
        Caregiver c = caregiver(); // zone == null
        Zone target = zone(4);
        when(caregiverRepository.findById(cid)).thenReturn(Optional.of(c));
        when(zoneRepository.findByZoneNumber(4)).thenReturn(Optional.of(target));
        when(caregiverRepository.existsByZone(target)).thenReturn(true);
        assertEquals("That zone is taken by another caregiver", service.changeCaregiverZone(cid, 4));
        verify(caregiverRepository, never()).save(any());
    }

    // UT-034
    @Test
    void addSkill_caregiverNotFound() {
        when(caregiverRepository.findById(cid)).thenReturn(Optional.empty());
        assertEquals("The caregiver with that id does not exist", service.addCareSkillToCaregiver(cid, sid));
    }

    // UT-035
    @Test
    void addSkill_skillNotFound() {
        when(caregiverRepository.findById(cid)).thenReturn(Optional.of(caregiver()));
        when(careSkillRepository.findById(sid)).thenReturn(Optional.empty());
        assertEquals("The care skill with that id does not exist", service.addCareSkillToCaregiver(cid, sid));
    }

    // UT-036
    @Test
    void addSkill_duplicate() {
        Caregiver c = caregiver();
        CareSkill s = skill(sid);
        c.setCareSkills(new ArrayList<>(List.of(s)));
        when(caregiverRepository.findById(cid)).thenReturn(Optional.of(c));
        when(careSkillRepository.findById(sid)).thenReturn(Optional.of(s));
        assertEquals("The caregiver already has that care skill", service.addCareSkillToCaregiver(cid, sid));
        verify(caregiverRepository, never()).save(any());
    }

    // UT-037
    @Test
    void addSkill_nullList_initialised() {
        Caregiver c = caregiver(); // careSkills == null
        CareSkill s = skill(sid);
        when(caregiverRepository.findById(cid)).thenReturn(Optional.of(c));
        when(careSkillRepository.findById(sid)).thenReturn(Optional.of(s));
        assertEquals("Care skill added successfully", service.addCareSkillToCaregiver(cid, sid));
        assertNotNull(c.getCareSkills());
        assertEquals(1, c.getCareSkills().size());
        verify(caregiverRepository).save(c);
    }

    // UT-038
    @Test
    void addSkill_existingList_added() {
        Caregiver c = caregiver();
        c.setCareSkills(new ArrayList<>(List.of(skill(UUID.randomUUID()))));
        CareSkill s = skill(sid);
        when(caregiverRepository.findById(cid)).thenReturn(Optional.of(c));
        when(careSkillRepository.findById(sid)).thenReturn(Optional.of(s));
        assertEquals("Care skill added successfully", service.addCareSkillToCaregiver(cid, sid));
        assertEquals(2, c.getCareSkills().size());
    }

    // UT-039
    @Test
    void update_notFound() {
        when(caregiverRepository.findById(cid)).thenReturn(Optional.empty());
        assertEquals("The caregiver with that id does not exist", service.updateCaregiver(cid, caregiver()));
        verify(caregiverRepository, never()).save(any());
    }

    // UT-040
    @Test
    void update_found() {
        Caregiver existing = caregiver();
        Caregiver incoming = new Caregiver();
        incoming.setFirstName("Janet");
        incoming.setLastName("Ingabire");
        incoming.setPhone("0788111111");
        when(caregiverRepository.findById(cid)).thenReturn(Optional.of(existing));
        assertEquals("Caregiver updated successfully", service.updateCaregiver(cid, incoming));
        assertEquals("Janet", existing.getFirstName());
        assertEquals("Ingabire", existing.getLastName());
        assertEquals("0788111111", existing.getPhone());
        verify(caregiverRepository).save(existing);
    }

    // UT-041
    @Test
    void delete_notFound() {
        when(caregiverRepository.findById(cid)).thenReturn(Optional.empty());
        assertEquals("The caregiver with that id does not exist", service.deleteCaregiver(cid));
        verify(caregiverRepository, never()).deleteById(any());
    }

    // UT-042
    @Test
    void delete_found() {
        when(caregiverRepository.findById(cid)).thenReturn(Optional.of(caregiver()));
        assertEquals("Caregiver deleted successfully", service.deleteCaregiver(cid));
        verify(caregiverRepository).deleteById(cid);
    }
}
