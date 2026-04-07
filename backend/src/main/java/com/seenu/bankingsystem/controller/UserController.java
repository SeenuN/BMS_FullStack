package com.seenu.bankingsystem.controller;

import com.seenu.bankingsystem.dto.LoginRequest;
import com.seenu.bankingsystem.dto.LoginResponse;
import com.seenu.bankingsystem.entity.User;
import com.seenu.bankingsystem.security.JwtUtil;
import com.seenu.bankingsystem.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/register")
    public User registerUser(@RequestBody User user) {
        return userService.registerUser(user);
    }

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest request) {

        LoginResponse response = new LoginResponse();

        User user = userService.findByEmail(request.getEmail());

        if (user == null) {
            response.setMessage("User not found");
            return response;
        }

        if (passwordEncoder.matches(request.getPassword(), user.getPassword())) {

            String token = jwtUtil.generateToken(user.getEmail(), user.getRoleId());
            String role = (user.getRoleId() == 1) ? "ADMIN" : "USER";

            response.setToken(token);
            response.setRole(role);
            return response;
        }

        response.setMessage("Invalid password");
        return response;
    }


    @GetMapping
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

    @PutMapping("/{id}")
    public User updateUser(@PathVariable Long id, @RequestBody User user) {
        return userService.updateUser(id, user);
    }

    @DeleteMapping("/{id}")
    public String deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return "User deleted successfully";
    }
}