package com.example.demo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;

@Entity
public class User {
    
    @Id
    @Column(name="email")
    private  String email;

    @Column(name="name")    
    private String name;

    @Column(name="password")
    private String password;

    public String getName(){
        return this.name;
    }
    public void setName( String name ){
        this.name = name;
    }
    public void setPassword(String password){
        this.password = password;
    }
    public String getPassword(){
        return this.password;
    }
    public void setEmail(String email){
        this.email = email;
    }
    public String getEmail(){
        return this.email;
    }

}

