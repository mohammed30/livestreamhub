package com.livestream.controller;

import com.livestream.model.Room;
import com.livestream.repository.RoomRepository;
import com.livestream.service.LiveKitService;
import lombok.Data;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rooms")
@CrossOrigin(origins = "*")
public class RoomController {

    @Autowired
    private LiveKitService liveKitService;

    @Autowired
    private RoomRepository roomRepository;

    @GetMapping
    public List<Room> listRooms() {
        return roomRepository.findAll();
    }

    @GetMapping("/active")
    public List<LiveKitService.RoomStatus> listActiveRooms() {
        return liveKitService.listActiveRooms();
    }

    @PostMapping
    public Room createRoom(@RequestBody Room room) {
        return roomRepository.save(room);
    }

    @PostMapping("/{roomName}/token")
    public TokenResponse getToken(@PathVariable String roomName, @RequestBody TokenRequest request) {
        String token = liveKitService.createToken(roomName, request.getIdentity(), request.getName());
        TokenResponse response = new TokenResponse();
        response.setToken(token);
        return response;
    }

    @Data
    public static class TokenRequest {
        private String identity;
        private String name;
    }

    @Data
    public static class TokenResponse {
        private String token;
    }
}
