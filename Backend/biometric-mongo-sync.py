import requests
import json
import csv
from datetime import datetime
from pymongo import MongoClient
from bson import ObjectId

class BiometricMongoSync:
    def __init__(self, ip, port=80, mongo_uri="mongodb://localhost:27017"):
        self.ip = ip
        self.port = port
        self.mongo_uri = mongo_uri
        self.api_url = f"http://{ip}:{port}/api"
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'application/json, text/plain, */*',
            'Content-Type': 'application/json',
            'Referer': f'http://{ip}:{port}/home.html'
        })
        
    def login(self, username="admin", password="12345678"):
        """Setup session with credentials"""
        self.session.cookies.set('username', username)
        self.session.cookies.set('pwd', password)
        return True
    
    def connect_to_mongodb(self):
        """Connect to MongoDB"""
        try:
            self.client = MongoClient(self.mongo_uri)
            self.db = self.client['hrms']  # Your database name
            print("✅ Connected to MongoDB successfully")
            return True
        except Exception as e:
            print(f"❌ MongoDB connection error: {e}")
            return False
    
    def get_attendance_records(self, start_index=0, batch_size=100):
        """Get attendance records from device"""
        print(f"📊 Fetching attendance records (start: {start_index}, batch: {batch_size})")
        
        request_data = {
            "cmd": "getlog",
            "password": "12345678",
            "from": start_index,
            "to": start_index + batch_size
        }
        
        try:
            response = self.session.post(self.api_url, json=request_data, timeout=15)
            
            if response.status_code == 200:
                data = response.json()
                
                if data.get('result') == True:
                    records = data.get('record', [])
                    total_count = data.get('count', 0)
                    
                    print(f"✅ Retrieved {len(records)} records (total: {total_count})")
                    return records, total_count
                else:
                    print(f"❌ API returned error: {data}")
                    return [], 0
            else:
                print(f"❌ HTTP Error: {response.status_code}")
                return [], 0
                
        except Exception as e:
            print(f"❌ Error fetching records: {e}")
            return [], 0
    
    def parse_attendance_record(self, record):
        """Parse a single attendance record for MongoDB"""
        return {
            'user_id': record.get('enrollid', ''),
            'name': record.get('name', ''),
            'department': 'Unknown',  # Will be updated when matched with user
            'date': record.get('time', '').split(' ')[0] if record.get('time') else '',
            'checkIn': record.get('time', '') if record.get('inout') == 0 else '',
            'checkOut': record.get('time', '') if record.get('inout') == 1 else '',
            'time': record.get('time', ''),
            'auth_type': self.get_auth_type_name(record.get('mode', 0)),
            'direction': self.get_direction_name(record.get('inout', 0)),
            'mode': record.get('mode', 0),
            'deviceIP': self.ip,
            'recordType': 'biometric',
            'verified': True,
            'createdAt': datetime.now(),
            'updatedAt': datetime.now()
        }
    
    def get_auth_type_name(self, mode):
        """Convert mode number to readable name"""
        auth_types = {
            0: 'Password',
            1: 'Fingerprint',
            2: 'Face Recognition', 
            3: 'Card',
            4: 'Palm',
            8: 'Face Recognition',
            9: 'Fingerprint',
            15: 'Face + Fingerprint',
            16: 'Face',
            255: 'Unknown'
        }
        return auth_types.get(mode, f'Mode {mode}')
    
    def get_direction_name(self, inout):
        """Convert inout number to readable name"""
        directions = {
            0: 'Check-In',
            1: 'Check-Out', 
            2: 'Break-Out',
            3: 'Break-In',
            4: 'Overtime-In',
            5: 'Overtime-Out'
        }
        return directions.get(inout, f'Type {inout}')
    
    def update_employee_department(self, record):
        """Update employee department based on user_id"""
        try:
            # Try to find employee in users collection
            user = self.db.users.find_one({'user_id': record['user_id']})
            if user:
                record['department'] = user.get('department', 'Unknown')
                print(f"📝 Updated department for user {record['user_id']}: {record['department']}")
        except Exception as e:
            print(f"⚠️ Could not update department: {e}")
    
    def save_to_mongodb(self, records):
        """Save attendance records to MongoDB"""
        if not records:
            print("❌ No records to save")
            return 0
        
        print(f"💾 Saving {len(records)} records to MongoDB...")
        saved_count = 0
        
        for record in records:
            try:
                # Parse and enhance record
                parsed_record = self.parse_attendance_record(record)
                
                # Update department from user data
                self.update_employee_department(parsed_record)
                
                # Check if record already exists
                existing = self.db.attendance.find_one({
                    'user_id': parsed_record['user_id'],
                    'date': parsed_record['date'],
                    'time': parsed_record['time']
                })
                
                if existing:
                    print(f"⚠️ Record already exists: {parsed_record['user_id']} - {parsed_record['time']}")
                    continue
                
                # Insert new record
                result = self.db.attendance.insert_one(parsed_record)
                if result.inserted_id:
                    saved_count += 1
                    print(f"✅ Saved: {parsed_record['user_id']} - {parsed_record['time']} - {parsed_record['direction']}")
                
            except Exception as e:
                print(f"❌ Error saving record {record.get('enrollid', 'unknown')}: {e}")
        
        print(f"✅ Successfully saved {saved_count} new records to MongoDB")
        return saved_count
    
    def get_all_records_and_save(self, max_records=None):
        """Get all attendance records and save to MongoDB"""
        print(f"🚀 Starting MongoDB sync process...")
        
        # Connect to MongoDB
        if not self.connect_to_mongodb():
            return False
        
        all_records = []
        start_index = 0
        batch_size = 100
        total_saved = 0
        
        # First, get a sample to see total count
        sample_records, total_count = self.get_attendance_records(0, 10)
        
        if total_count == 0:
            print("❌ No records found in device")
            return False
        
        print(f"📋 Device reports {total_count} total records")
        
        if max_records:
            print(f"🎯 Limiting to {max_records} records as requested")
            total_count = min(total_count, max_records)
        
        # Fetch records in batches and save to MongoDB
        while start_index < total_count:
            records, _ = self.get_attendance_records(start_index, batch_size)
            
            if not records:
                break
            
            # Save this batch to MongoDB
            batch_saved = self.save_to_mongodb(records)
            total_saved += batch_saved
            
            all_records.extend(records)
            start_index += len(records)
            
            progress = (start_index / total_count) * 100
            print(f"📈 Progress: {start_index}/{total_count} ({progress:.1f}%) - Saved: {total_saved}")
            
            # Safety break to prevent infinite loops
            if len(records) == 0 or start_index >= 5000:
                break
        
        print(f"\n🎉 MongoDB Sync Complete!")
        print(f"📊 Total processed: {len(all_records)}")
        print(f"💾 Total saved to MongoDB: {total_saved}")
        
        # Close MongoDB connection
        self.client.close()
        
        return True
    
    def run_mongo_sync(self, max_records=None):
        """Run the complete MongoDB sync process"""
        print(f"=== Biometric to MongoDB Sync ===")
        print(f"Device: {self.api_url}")
        print(f"MongoDB: {self.mongo_uri}")
        print(f"Syncing: User ID, Name, Time, Auth Type, Direction\n")
        
        # Login to device
        self.login()
        
        # Get all records and save to MongoDB
        return self.get_all_records_and_save(max_records)

def main():
    # Configure your settings
    sync = BiometricMongoSync("192.168.1.110", 80, "mongodb://localhost:27017")
    
    # You can limit the number of records for testing
    # sync.run_mongo_sync(max_records=100)  # Save only 100 records for testing
    sync.run_mongo_sync()  # Save all records (may take time)

if __name__ == "__main__":
    main()
