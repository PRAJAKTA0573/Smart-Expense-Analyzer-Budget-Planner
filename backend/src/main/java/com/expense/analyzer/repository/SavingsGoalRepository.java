package com.expense.analyzer.repository;

import com.expense.analyzer.model.SavingsGoal;
import com.expense.analyzer.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SavingsGoalRepository extends JpaRepository<SavingsGoal, Long> {
    List<SavingsGoal> findAllByUser(User user);
}
