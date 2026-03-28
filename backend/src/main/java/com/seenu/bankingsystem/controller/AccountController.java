package com.seenu.bankingsystem.controller;

import com.seenu.bankingsystem.entity.Account;
import com.seenu.bankingsystem.service.AccountService;
import com.seenu.bankingsystem.dto.BalanceResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/accounts")
public class AccountController {

    @Autowired
    private AccountService accountService;

    @PostMapping("/create")
    public Account createAccount(
            @RequestParam Long userId,
            @RequestParam String accountType){

        return accountService.createAccount(userId, accountType);
    }


    @GetMapping("/balance")
    public BalanceResponse balance(
            @RequestParam String accountNumber
    ){
        return accountService.getBalance(accountNumber);
    }
}