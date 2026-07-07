package com.expense.analyzer.service;

import com.expense.analyzer.model.Transaction;
import com.expense.analyzer.model.User;
import com.expense.analyzer.repository.TransactionRepository;
import com.expense.analyzer.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class TransactionService {

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private UserRepository userRepository;

    public User getAuthenticatedUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }

    public List<Transaction> getAllTransactions() {
        User user = getAuthenticatedUser();
        return transactionRepository.findAllByUserOrderByTransactionDateDesc(user);
    }

    public List<Transaction> getTransactionsByDateRange(LocalDate startDate, LocalDate endDate) {
        User user = getAuthenticatedUser();
        return transactionRepository.findAllByUserAndTransactionDateBetweenOrderByTransactionDateDesc(user, startDate, endDate);
    }

    @Transactional
    public Transaction createTransaction(Transaction transaction) {
        User user = getAuthenticatedUser();
        transaction.setUser(user);
        return transactionRepository.save(transaction);
    }

    @Transactional
    public Transaction updateTransaction(Long id, Transaction transactionDetails) {
        User user = getAuthenticatedUser();
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Transaction not found with id: " + id));

        if (!transaction.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized to modify this transaction");
        }

        transaction.setAmount(transactionDetails.getAmount());
        transaction.setType(transactionDetails.getType());
        transaction.setCategory(transactionDetails.getCategory());
        transaction.setTransactionDate(transactionDetails.getTransactionDate());
        transaction.setDescription(transactionDetails.getDescription());

        return transactionRepository.save(transaction);
    }

    @Transactional
    public void deleteTransaction(Long id) {
        User user = getAuthenticatedUser();
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Transaction not found with id: " + id));

        if (!transaction.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized to delete this transaction");
        }

        transactionRepository.delete(transaction);
    }

    public String exportTransactionsToCSV() {
        List<Transaction> transactions = getAllTransactions();
        StringBuilder csvContent = new StringBuilder();
        csvContent.append("ID,Date,Type,Category,Amount,Description\n");

        for (Transaction t : transactions) {
            csvContent.append(t.getId()).append(",")
                    .append(t.getTransactionDate()).append(",")
                    .append(t.getType()).append(",")
                    .append("\"").append(t.getCategory().replace("\"", "\"\"")).append("\",")
                    .append(t.getAmount()).append(",")
                    .append("\"").append(t.getDescription() != null ? t.getDescription().replace("\"", "\"\"") : "").append("\"\n");
        }

        return csvContent.toString();
    }
}
