const { ObjectId } = require("mongodb");

class ContactService {
  constructor(client) {
    this.Contact = client.db().collection("contacts");
  }

  // Trích xuất dữ liệu contact hợp lệ từ payload
  extractContactData(payload) {
    const contact = {
      name: payload.name,
      email: payload.email,
      address: payload.address,
      phone: payload.phone,
      favorite: payload.favorite,
    };

    // Loại bỏ các field undefined
    Object.keys(contact).forEach(
      (key) => contact[key] === undefined && delete contact[key]
    );

    return contact;
  }

  // Tạo mới (hoặc cập nhật nếu đã tồn tại)
  async create(payload) {
    const contact = this.extractContactData(payload);

    const result = await this.Contact.findOneAndUpdate(
      contact,
      { $set: { favorite: contact.favorite === true } },
      { returnDocument: "after", upsert: true }
    );

    return result;
  }

  // 🔹 Lấy danh sách contact theo điều kiện
  async find(filter) {
    const cursor = await this.Contact.find(filter);
    return await cursor.toArray();
  }

  // 🔹 Tìm contact theo tên (không phân biệt hoa thường)
  async findByName(name) {
    return await this.find({
      name: {
        $regex: new RegExp(new RegExp(name)),
        $options: "i",
      },
    });
  }

  // 🔹 Tìm contact theo ID
  async findById(id) {
    return await this.Contact.findOne({
      _id: ObjectId.isValid(id) ? new ObjectId(id) : null,
    });
  }

  // 🔹 Cập nhật contact theo ID
  async update(id, payload) {
    const filter = {
      _id: ObjectId.isValid(id) ? new ObjectId(id) : null,
    };

    const update = this.extractContactData(payload);

    const result = await this.Contact.updateOne(
      filter,
      { $set: update }
    );

    // Không tìm thấy contact
    if (result.matchedCount === 0) {
      return null;
    }

    return true;
  }

  // 🔹 Xóa contact theo ID (đoạn code trong hình)
  async delete(id) {
    const result = await this.Contact.findOneAndDelete({
      _id: ObjectId.isValid(id) ? new ObjectId(id) : null,
    });

    return result;
  }
    // 🔹 Lấy danh sách contact yêu thích
  async findFavorite() {
    return await this.find({ favorite: true });
  }
  
  async deleteAll() {
  const result = await this.Contact.deleteMany({});
  return result.deletedCount;
  }

}

module.exports = ContactService;