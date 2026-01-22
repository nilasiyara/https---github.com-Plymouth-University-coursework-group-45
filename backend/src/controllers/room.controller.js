import Room from "../model/Room.model.js";
import cloudinary from "../config/cloudinary.js";

/**
 * Upload images to Cloudinary
 */
const uploadImages = async (files) => {
  const uploadPromises = files.map((file) =>
    cloudinary.uploader.upload(
      `data:${file.mimetype};base64,${file.buffer.toString("base64")}`,
      {
        folder: "hotel_rooms",
      }
    )
  );

  const results = await Promise.all(uploadPromises);
  return results.map((img) => img.secure_url);
};

/**
 * @desc Create Room
 * @route POST /api/rooms
 * @access Admin
 */
export const createRoom = async (req, res) => {
  try {
    const { roomNumber, type, price, status, description } = req.body;

    if (!roomNumber || !type || !price) {
      return res.status(400).json({ message: "Required fields missing" });
    }

    const roomExists = await Room.findOne({ roomNumber });
    if (roomExists) {
      return res.status(400).json({ message: "Room already exists" });
    }

    let images = [];
    if (req.files?.length > 0) {
      images = await uploadImages(req.files);
    }

    const room = await Room.create({
      roomNumber,
      type,
      price,
      status,
      description,
      images,
    });

    res.status(201).json({
      success: true,
      message: "Room created successfully",
      room,
    });
  } catch (error) {
    console.error("Create room error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * @desc Get All Rooms
 * @route GET /api/rooms
 * @access Public
 */
export const getRooms = async (req, res) => {
  try {
    const rooms = await Room.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      count: rooms.length,
      rooms,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * @desc Get Single Room
 * @route GET /api/rooms/:id
 * @access Public
 */
export const getRoomById = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.json({ success: true, room });
  } catch (error) {
    res.status(500).json({ message: "Invalid room ID" });
  }
};

/**
 * @desc Update Room
 * @route PUT /api/rooms/:id
 * @access Admin
 */
export const updateRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    const { roomNumber, type, price, status, description } = req.body;

    if (roomNumber) room.roomNumber = roomNumber;
    if (type) room.type = type;
    if (price) room.price = price;
    if (status) room.status = status;
    if (description !== undefined) room.description = description;

    if (req.files?.length > 0) {
      const images = await uploadImages(req.files);
      room.images = images;
    }

    const updatedRoom = await room.save();

    res.json({
      success: true,
      message: "Room updated successfully",
      room: updatedRoom,
    });
  } catch (error) {
    console.error("Update room error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * @desc Delete Room
 * @route DELETE /api/rooms/:id
 * @access Admin
 */
export const deleteRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    await room.deleteOne();

    res.json({
      success: true,
      message: "Room deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
