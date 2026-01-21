import { S3Client, CreateBucketCommand } from "@aws-sdk/client-s3";

const s3 = new S3Client({
  region: "ap-southeast-1",
  endpoint: "http://localhost:4566",
  forcePathStyle: true,
  credentials: { accessKeyId: "test", secretAccessKey: "test" },
});

const create = async () => {
  try {
    await s3.send(
      new CreateBucketCommand({
        Bucket: "waragud-nga-bucket",
        CreateBucketConfiguration: { LocationConstraint: "ap-southeast-1" },
      }),
    );
    console.log("✅ Bucket created!");
  } catch (err) {
    // Ignore error if bucket already exists
  }
};
create();
