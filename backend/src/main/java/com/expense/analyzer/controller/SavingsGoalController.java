package com.expense.analyzer.controller;

import com.expense.analyzer.model.SavingsGoal;
import com.expense.analyzer.service.SavingsGoalService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/goals")
public class SavingsGoalController {

    @Autowired
    private SavingsGoalService savingsGoalService;

    @GetMapping
    public ResponseEntity<List<SavingsGoal>> getAllGoals() {
        return ResponseEntity.ok(savingsGoalService.getAllGoals());
    }

    @PostMapping
    public ResponseEntity<SavingsGoal> createGoal(@Valid @RequestBody SavingsGoal goal) {
        return ResponseEntity.ok(savingsGoalService.createGoal(goal));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SavingsGoal> updateGoal(
            @PathVariable Long id, 
            @Valid @RequestBody SavingsGoal goal) {
        return ResponseEntity.ok(savingsGoalService.updateGoal(id, goal));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteGoal(@PathVariable Long id) {
        savingsGoalService.deleteGoal(id);
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/{id}/deposit")
    public ResponseEntity<SavingsGoal> depositToGoal(
            @PathVariable Long id, 
            @RequestParam BigDecimal amount) {
        return ResponseEntity.ok(savingsGoalService.depositToGoal(id, amount));
    }
}
