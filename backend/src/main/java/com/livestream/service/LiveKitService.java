package com.livestream.service;

import io.livekit.server.*;
import livekit.LivekitModels;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import retrofit2.Call;
import retrofit2.Response;

@Service
public class LiveKitService {
    private static final Logger logger = LoggerFactory.getLogger(LiveKitService.class);

    @Value("${livekit.api.key}")
    private String apiKey;

    @Value("${livekit.api.secret}")
    private String apiSecret;

    @Value("${livekit.api.url}")
    private String host;

    private RoomServiceClient roomServiceClient;

    @PostConstruct
    public void init() {
        logger.info("Initializing RoomServiceClient with host: {}", host);
        this.roomServiceClient = RoomServiceClient.create(host, apiKey, apiSecret);
    }

    public String createToken(String roomName, String participantIdentity, String participantName) {
        AccessToken at = new AccessToken(apiKey, apiSecret);
        at.setIdentity(participantIdentity);
        at.setName(participantName);

        at.addGrants(new RoomJoin(true));
        at.addGrants(new RoomName(roomName));
        at.addGrants(new CanPublish(true));
        at.addGrants(new CanSubscribe(true));

        return at.toJwt();
    }

    public List<RoomStatus> listActiveRooms() {
        if (roomServiceClient == null) {
            logger.error("RoomServiceClient is not initialized!");
            return new ArrayList<>();
        }
        try {
            Call<List<LivekitModels.Room>> roomsCall = roomServiceClient.listRooms();
            Response<List<LivekitModels.Room>> roomsResponse = roomsCall.execute();
            List<LivekitModels.Room> rooms = roomsResponse.body();
            
            if (rooms == null) return new ArrayList<>();

            List<RoomStatus> statusList = new ArrayList<>();

            for (LivekitModels.Room room : rooms) {
                RoomStatus status = new RoomStatus();
                status.setName(room.getName());
                status.setParticipantCount(room.getNumParticipants());
                
                // Fetch participant names
                try {
                    Call<List<LivekitModels.ParticipantInfo>> pCall = roomServiceClient.listParticipants(room.getName());
                    Response<List<LivekitModels.ParticipantInfo>> pResponse = pCall.execute();
                    List<LivekitModels.ParticipantInfo> participants = pResponse.body();

                    if (participants != null) {
                        status.setParticipants(participants.stream()
                                .map(p -> p.getName().isEmpty() ? p.getIdentity() : p.getName())
                                .collect(Collectors.toList()));
                    } else {
                        status.setParticipants(new ArrayList<>());
                    }
                } catch (Exception e) {
                    logger.error("Error listing participants for room {}: {}", room.getName(), e.getMessage());
                    status.setParticipants(new ArrayList<>());
                }
                
                statusList.add(status);
            }
            return statusList;
        } catch (Exception e) {
            logger.error("Error listing rooms: {}", e.getMessage());
            return new ArrayList<>();
        }
    }

    @lombok.Data
    public static class RoomStatus {
        private String name;
        private int participantCount;
        private List<String> participants;
    }
}
