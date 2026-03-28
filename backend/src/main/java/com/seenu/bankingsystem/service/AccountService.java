package com.seenu.bankingsystem.service;

import com.seenu.bankingsystem.entity.Account;
import com.seenu.bankingsystem.dto.BalanceResponse;
import com.seenu.bankingsystem.repository.AccountRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.UUID;

@Service
public class AccountService {

    @Autowired
    private AccountRepository accountRepository;

    public Account createAccount(Long userId, String accountType){

        Account account = new Account();

        account.setUserId(userId);
        account.setAccountType(accountType);
        account.setBalance(BigDecimal.ZERO);
        account.setStatus("ACTIVE");

        String accNumber = UUID.randomUUID().toString().substring(0,12);
        account.setAccountNumber(accNumber);

        return accountRepository.save(account);
    }


    public BalanceResponse getBalance(String accountNumber){

        Account account = accountRepository
                .findByAccountNumber(accountNumber)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        return new BalanceResponse(
                account.getAccountNumber(),
                account.getBalance()
        );
    }
}