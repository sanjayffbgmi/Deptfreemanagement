package com.example.demo;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class EntityService{
    
    @Autowired
    RepoInterface repo;

    public String addUser(User user){
       try{
           repo.save(user);
           return "user saved Successfully!";
       }
       catch(Exception e){
         System.out.print(e.getMessage());
         return e.getMessage();
       }
    }

    public Optional<User> getuser(String email){
       try {
            return repo.findById(email);
       } catch (Exception e) {
        System.out.println(e.getMessage());
       }
       return null;
    }
}