package com.expense.analyzer.service;

import com.expense.analyzer.model.SavingsGoal;
import com.expense.analyzer.model.User;
import com.expense.analyzer.repository.SavingsGoalRepository;
import com.expense.analyzer.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class SavingsGoalService {

    @Autowired
    private SavingsGoalRepository savingsGoalRepository;

    @Autowired
    private UserRepository userRepository;

    public User getAuthenticatedUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }

    public List<SavingsGoal> getAllGoals() {
        User user = getAuthenticatedUser();
        return savingsGoalRepository.findAllByUser(user);
    }

    @Transactional
    public SavingsGoal createGoal(SavingsGoal goal) {
        User user = getAuthenticatedUser();
        goal.setUser(user);
        if (goal.getCurrentAmount() == null) {
            goal.setCurrentAmount(BigDecimal.ZERO);
        }
        return savingsGoalRepository.save(goal);
    }

    @Transactional
    public SavingsGoal updateGoal(Long id, SavingsGoal goalDetails) {
        User user = getAuthenticatedUser();
        SavingsGoal goal = savingsGoalRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Savings goal not found with id: " + id));

        if (!goal.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized to modify this savings goal");
        }

        goal.setName(goalDetails.getName());
        goal.setTargetAmount(goalDetails.getTargetAmount());
        if (goalDetails.getCurrentAmount() != null) {
            goal.setCurrentAmount(goalDetails.getCurrentAmount());
        }
        goal.setTargetDate(goalDetails.getTargetDate());

        return savingsGoalRepository.save(goal);
    }

    @Transactional
    public SavingsGoal depositToGoal(Long id, BigDecimal amount) {
        User user = getAuthenticatedUser();
        SavingsGoal goal = savingsGoalRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Savings goal not found with id: " + id));

        if (!goal.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized to deposit to this savings goal");
        }

        BigDecimal newAmount = goal.getCurrentAmount().add(amount);
        if (newAmount.compareTo(BigDecimal.ZERO) < 0) {
            newAmount = BigDecimal.ZERO;
        }
        goal.setCurrentAmount(newAmount);

        return savingsGoalRepository.save(goal);
    }

    @Transactional
    public void deleteGoal(Long id) {
        User user = getAuthenticatedUser();
        SavingsGoal goal = savingsGoalRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Savings goal not found with id: " + id));

        if (!goal.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized to delete this savings goal");
        }

        savingsGoalRepository.delete(goal);
    }
}
