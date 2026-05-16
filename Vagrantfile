Vagrant.configure("2") do |config|

  config.vm.boot_timeout = 600

  config.vm.box = "ubuntu/jammy64"

  config.vm.hostname = "fullstack-lab"

  config.vm.network "private_network", ip: "192.168.56.10"

  config.vm.network "forwarded_port", guest: 3000, host: 3000

  config.vm.network "forwarded_port", guest: 8080, host: 8080

  config.vm.network "forwarded_port", guest: 9000, host: 9000

  config.vm.provider "virtualbox" do |vb|
    vb.memory = 6144
    vb.cpus = 4
  end

  config.vm.provision "shell", inline: <<-SHELL

    apt-get update

    apt-get install -y docker.io

    apt-get install -y openjdk-17-jdk

    systemctl start docker
    systemctl enable docker

  SHELL

end
