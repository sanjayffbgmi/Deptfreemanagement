package com.example.demo;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;



@CrossOrigin("*")
@Controller
public class EndPoint {

    @Autowired
    EntityService entityService;
    
    @PostMapping("/saveUser")
    public String addUser(@RequestBody User user){
        System.out.println(user.getName()+" "+user.getPassword()+" "+user.getEmail());
        try {       
            return entityService.addUser(user).toString();
        } catch (Exception e) {
            return e.getMessage();
        }
    }

    @GetMapping("/getUser")
    @ResponseBody
    public String getUser(@RequestParam("email") String email, @RequestParam("password") String password){
            System.out.println(email+" "+password);
            Optional<User> optionalUser = entityService.getuser(email);
            if(optionalUser.isEmpty()) return null;
            User user = optionalUser.get();
            if(user.getEmail().equals(email) && user.getPassword().equals(password)) return "validation successfull!";
            return null;
    }
}   
