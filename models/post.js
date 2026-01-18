const mongoose = require("mongoose");

const postSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"     // ✅ model name
    },

    date: {
        type: Date,
        default: Date.now
    },

    content: String,

    likes: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user"  // ✅ model name
        }
    ]
});

module.exports = mongoose.model("post", postSchema);
