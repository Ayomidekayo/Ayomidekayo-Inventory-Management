import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  message:{type:String, required:true},
  itemId:{type:mongoose.Schema.Types.ObjectId, ref:'Item'},
  date:{type:Date, default:Date.now},
  read:{type:Boolean, default:false}
});
export default mongoose.model('Notification', schema);
