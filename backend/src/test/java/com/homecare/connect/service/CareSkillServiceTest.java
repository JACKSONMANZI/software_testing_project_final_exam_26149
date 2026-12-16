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

import com.homecare.connect.domain.CareSkill;
import com.homecare.connect.repository.CareSkillRepository;

/** White-box unit tests for CareSkillService (UT-053 to UT-056). */
@ExtendWith(MockitoExtension.class)
class CareSkillServiceTest {

    @Mock private CareSkillRepository careSkillRepository;
    @InjectMocks private CareSkillService service;

    private final UUID id = UUID.randomUUID();

    private CareSkill skill(String name) {
        CareSkill s = new CareSkill();
        s.setName(name);
        return s;
    }

    // UT-053
    @Test
    void update_notFound() {
        when(careSkillRepository.findById(id)).thenReturn(Optional.empty());
        assertEquals("The care skill with that id does not exist", service.updateCareSkill(id, skill("Elderly care")));
        verify(careSkillRepository, never()).save(any());
    }

    // UT-054
    @Test
    void update_found() {
        CareSkill existing = skill("Elderly care");
        when(careSkillRepository.findById(id)).thenReturn(Optional.of(existing));
        assertEquals("Care skill updated successfully", service.updateCareSkill(id, skill("Wound care")));
        assertEquals("Wound care", existing.getName());
        verify(careSkillRepository).save(existing);
    }

    // UT-055
    @Test
    void delete_notFound() {
        when(careSkillRepository.findById(id)).thenReturn(Optional.empty());
        assertEquals("The care skill with that id does not exist", service.deleteCareSkill(id));
        verify(careSkillRepository, never()).deleteById(any());
    }

    // UT-056
    @Test
    void delete_found() {
        when(careSkillRepository.findById(id)).thenReturn(Optional.of(skill("Elderly care")));
        assertEquals("Care skill deleted successfully", service.deleteCareSkill(id));
        verify(careSkillRepository).deleteById(id);
    }
}
